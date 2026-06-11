import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Body,
  UseGuards,
} from "@nestjs/common";
import { BooksService } from "./books.service";
import { AccessTokenGuard } from "guards/access-jwt.guard";
import type { Request } from "express";

type CreateExchangeBody = {
  offeredBookId?: string;
};

@Controller("books")
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  findAll(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("search") search?: string,
    @Query("sort") sort?: string,
  ) {
    const pageNumber = page ? Number(page) : 1;
    const limitNumber = limit ? Number(limit) : 10;

    return this.booksService.findAll(pageNumber, limitNumber, sort, search);
  }

  @UseGuards(AccessTokenGuard)
  @Post(":id/request-exchange")
  async createExchange(
    @Param("id") id: string,
    @Req() req: Request,
    @Body() body: CreateExchangeBody,
  ) {
    const user: any = req.user;
    return this.booksService.createExchange(
      Number(user.id),
      id,
      body?.offeredBookId,
    );
  }

  @Get("users/:id/books")
  async booksByUser(@Param("id") id: string) {
    const userId = Number(id);
    return this.booksService.findByOwner(userId);
  }

  @UseGuards(AccessTokenGuard)
  @Get("exchanges/me")
  async myExchanges(@Req() req: Request) {
    const user: any = req.user;
    return this.booksService.findExchangesForUser(Number(user.id));
  }

  @UseGuards(AccessTokenGuard)
  @Get("exchanges/:id")
  async getExchange(@Param("id") id: string, @Req() req: Request) {
    const user: any = req.user;
    const ex = await this.booksService.getExchangeById(id);
    if (!ex) return null;
    if (ex.ownerId !== Number(user.id) && ex.requesterId !== Number(user.id))
      return null;
    return ex;
  }

  @UseGuards(AccessTokenGuard)
  @Post("exchanges/:id/accept")
  async acceptExchange(
    @Param("id") id: string,
    @Req() req: Request,
    @Body() body: { offeredBookId?: string },
  ) {
    const user: any = req.user;
    return this.booksService.acceptExchange(
      id,
      Number(user.id),
      body?.offeredBookId,
    );
  }

  @UseGuards(AccessTokenGuard)
  @Post("exchanges/:id/reject")
  async rejectExchange(@Param("id") id: string, @Req() req: Request) {
    const user: any = req.user;
    return this.booksService.rejectExchange(id, Number(user.id));
  }
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.booksService.findOne(id);
  }
}
