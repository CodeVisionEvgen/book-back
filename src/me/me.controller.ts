import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
} from "@nestjs/common";
import { MeService } from "./me.service";
import { AddMyBookDto } from "./dto/add-my-book.dto";
import { GetUser } from "decorators/user.decorator";
import { User } from "src/user/entities/user.entity";
import { AccessTokenGuard } from "guards/access-jwt.guard";

@Controller("me")
export class MeController {
  constructor(private readonly meService: MeService) {}

  @UseGuards(AccessTokenGuard)
  @Post("books")
  create(@Body() addMyBookDto: AddMyBookDto, @GetUser() user: User) {
    return this.meService.create({ ...addMyBookDto, user });
  }

  @UseGuards(AccessTokenGuard)
  @Get("books")
  findAll(@GetUser() user: User) {
    return this.meService.findAllMyBooks(user.id);
  }

  @UseGuards(AccessTokenGuard)
  @Delete("books/:id")
  remove(@Param("id") id: string, @GetUser() user: User) {
    return this.meService.remove(id, user.id);
  }
}
