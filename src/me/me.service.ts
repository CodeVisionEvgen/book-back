import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Book } from "src/books/entities/book.entity";
import { Repository } from "typeorm";
import { CreateMyBookDto } from "./dto/create-my-book.dto";
import { User } from "src/user/entities/user.entity";

@Injectable()
export class MeService {
  constructor(
    @InjectRepository(Book) private readonly booksRepository: Repository<Book>,
  ) {}

  private getMyBookQB(userId: number | string) {
    return this.booksRepository
      .createQueryBuilder("books")
      .leftJoinAndSelect("books.owner", "owner")
      .where("owner.id = :userId", { userId })
      .orderBy("books.createdAt", "DESC")
      .select(["books", "owner.name", "owner.email"]);
  }

  create(createMyBookDto: CreateMyBookDto) {
    const book: Partial<Book> = {
      author: createMyBookDto.author,
      name: createMyBookDto.name,
      photo: createMyBookDto.photo,
      owner: { id: createMyBookDto.user.id } as User,
    };
    return this.booksRepository.save(book);
  }

  findAllMyBooks(userId: string | number) {
    return this.getMyBookQB(userId).getMany();
  }

  remove(id: string, userId: number) {
    return this.getMyBookQB(userId)
      .where("books.id = :id", { id })
      .delete()
      .execute();
  }
}
