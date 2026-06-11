import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { Book } from "./entities/book.entity";
import { Exchange } from "./entities/exchange.entity";
import { BOOK_NOT_FOUND } from "common/error.constants";
import { MailerService } from "@nestjs-modules/mailer";

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book) private readonly bookRepository: Repository<Book>,
    @InjectRepository(Exchange)
    private readonly exchangeRepository: Repository<Exchange>,
    private readonly mailerService: MailerService,
  ) {}

  allowedSortMethods = { ASC: "ASC", DESC: "DESC" };

  async findAll(
    page: number = 1,
    limit: number = 10,
    sort?: string,
    search?: string,
  ) {
    const skip = (page - 1) * limit;

    const queryBuilder = this.bookRepository
      .createQueryBuilder("books")
      .leftJoinAndSelect("books.owner", "owner")
      .select(["books", "owner.id", "owner.name", "owner.email"])
      .orderBy(
        "books.name",
        this.allowedSortMethods[sort?.toUpperCase() || "ASC"],
      )
      .take(limit)
      .skip(skip);

    if (search) {
      queryBuilder.where(
        "(books.name LIKE :search OR books.author LIKE :search)",
        { search: `%${search}%` },
      );
    }

    const [data, total] = await queryBuilder.getManyAndCount();
    const lastPage = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        lastPage,
        limit,
      },
    };
  }

  async findOne(id: string) {
    const book = await this.bookRepository
      .createQueryBuilder("books")
      .leftJoinAndSelect("books.owner", "owner")
      .select(["books", "owner.id", "owner.name", "owner.email"])
      .where("books.id = :id", { id })
      .getOne();

    if (!book) {
      throw new NotFoundException(BOOK_NOT_FOUND);
    }

    return book;
  }

  async remove(id: string) {
    const res = await this.bookRepository.delete({ id });
    return !!res.affected;
  }

  async createExchange(
    requesterId: number,
    requestedBookId: string,
    offeredBookId?: string,
  ) {
    const book = await this.findOne(requestedBookId);
    const ownerId = (book.owner as any).id;

    const saved = await this.exchangeRepository.save({
      requesterId,
      ownerId,
      requestedBookId,
      offeredBookId: offeredBookId || null,
    } as any);

    try {
      await this.mailerService.sendMail({
        to: book.owner.email,
        subject: `Book exchange request: ${book.name}`,
        text: `User ${requesterId} requested your book ${book.name}\nhttp://localhost:3001/exchange/${saved.id}`,
      });
    } catch (e) {}

    return saved;
  }

  async findExchangesForUser(userId: number) {
    const exchanges = await this.exchangeRepository.find({
      where: [{ ownerId: userId }, { requesterId: userId }],
    });

    const bookIds = new Set<string>();
    exchanges.forEach((e) => {
      if (e.requestedBookId) bookIds.add(e.requestedBookId);
      if (e.offeredBookId) bookIds.add(e.offeredBookId);
    });

    const books = bookIds.size
      ? await this.bookRepository.find({
          where: { id: In(Array.from(bookIds)) },
          relations: ["owner"],
        })
      : [];

    const booksMap: Record<string, Book> = {};
    books.forEach((b) => (booksMap[b.id] = b));

    return exchanges.map((e) => ({
      ...e,
      requestedBook: booksMap[e.requestedBookId],
      offeredBook: e.offeredBookId ? booksMap[e.offeredBookId] : null,
    }));
  }

  async getExchangeById(id: string) {
    const ex = await this.exchangeRepository.findOne({ where: { id } });
    if (!ex) return null;

    const requestedBook = await this.bookRepository.findOne({
      where: { id: ex.requestedBookId },
      relations: ["owner"],
    });
    const offeredBook = ex.offeredBookId
      ? await this.bookRepository.findOne({
          where: { id: ex.offeredBookId },
          relations: ["owner"],
        })
      : null;

    return { ...ex, requestedBook, offeredBook };
  }

  async acceptExchange(
    exchangeId: string,
    ownerId: number,
    offeredBookId?: string,
  ) {
    const ex = await this.exchangeRepository.findOne({
      where: { id: exchangeId },
    });
    if (!ex) return null;
    if (ex.ownerId !== ownerId) return null;
    if (ex.status !== "PENDING") return null;

    if (offeredBookId) {
      const offered = await this.bookRepository.findOne({
        where: { id: offeredBookId },
        relations: ["owner"],
      });
      if (!offered) return null;
      const offeredOwnerId = (offered.owner as any)?.id;
      if (offeredOwnerId !== ex.requesterId) return null;
      ex.offeredBookId = offeredBookId;
      await this.exchangeRepository.save(ex);
    }

    if (ex.offeredBookId) {
      const reqBook = await this.bookRepository.findOne({
        where: { id: ex.requestedBookId },
        relations: ["owner"],
      });
      const offBook = await this.bookRepository.findOne({
        where: { id: ex.offeredBookId },
        relations: ["owner"],
      });
      if (!reqBook || !offBook) return null;

      const requesterId = ex.requesterId;
      const ownerIdLocal = ex.ownerId;

      reqBook.owner = { id: requesterId } as any;
      offBook.owner = { id: ownerIdLocal } as any;

      await this.bookRepository.save(reqBook);
      await this.bookRepository.save(offBook);
    } else {
      // simple transfer of requested book to requester
      const reqBook = await this.bookRepository.findOne({
        where: { id: ex.requestedBookId },
        relations: ["owner"],
      });
      if (!reqBook) return null;
      reqBook.owner = { id: ex.requesterId } as any;
      await this.bookRepository.save(reqBook);
    }

    ex.status = "ACCEPTED";
    ex.processedAt = new Date();
    await this.exchangeRepository.save(ex);

    return ex;
  }

  async rejectExchange(exchangeId: string, ownerId: number) {
    const ex = await this.exchangeRepository.findOne({
      where: { id: exchangeId },
    });
    if (!ex) return null;
    if (ex.ownerId !== ownerId) return null;
    if (ex.status !== "PENDING") return null;

    ex.status = "REJECTED";
    ex.processedAt = new Date();
    await this.exchangeRepository.save(ex);

    return ex;
  }

  async findAllForAdmin() {
    return this.bookRepository
      .createQueryBuilder("books")
      .leftJoinAndSelect("books.owner", "owner")
      .select(["books", "owner.id", "owner.name", "owner.email"])
      .getMany();
  }

  async findByOwner(ownerId: number) {
    return this.bookRepository
      .createQueryBuilder("books")
      .leftJoinAndSelect("books.owner", "owner")
      .where("owner.id = :ownerId", { ownerId })
      .select(["books", "owner.id", "owner.name", "owner.email"])
      .getMany();
  }
}
