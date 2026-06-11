import { Module } from "@nestjs/common";
import { AdminController } from "./admin.controller";
import { UserModule } from "src/user/user.module";
import { BooksModule } from "src/books/books.module";

@Module({
  imports: [UserModule, BooksModule],
  controllers: [AdminController],
})
export class AdminModule {}
