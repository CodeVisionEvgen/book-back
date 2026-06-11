import { Controller, Get, Param, Post, Req, UseGuards } from "@nestjs/common";
import { AccessTokenGuard } from "guards/access-jwt.guard";
import { RolesGuard } from "guards/roles.guard";
import { Roles } from "decorators/roles.decorator";
import { Role } from "common/roles.enum";
import { UserService } from "src/user/user.service";
import { BooksService } from "src/books/books.service";
import { Request } from "express";

@Controller("admin")
@UseGuards(AccessTokenGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(
    private userService: UserService,
    private booksService: BooksService,
  ) {}

  @Get("/users")
  async users() {
    const users = await this.userService.findAll();
    // hide passwords
    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
    }));
  }

  @Post("/users/:id/make-admin")
  async makeAdmin(@Param("id") id: string) {
    const res = await this.userService.setRole(Number(id), Role.ADMIN);
    return res ? { ok: true } : { ok: false };
  }

  @Post("/users/:id/remove-admin")
  async removeAdmin(@Param("id") id: string) {
    const res = await this.userService.setRole(Number(id), Role.USER);
    return res ? { ok: true } : { ok: false };
  }

  @Get("/books")
  async adminBooks() {
    const books = await this.booksService.findAllForAdmin();
    return books;
  }

  @Post("/books/:id/delete")
  async deleteBook(@Param("id") id: string) {
    const ok = await this.booksService.remove(id);
    return { ok };
  }
}
