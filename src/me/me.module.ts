import { Module } from "@nestjs/common";
import { MeService } from "./me.service";
import { MeController } from "./me.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Book } from "src/books/entities/book.entity";
import { User } from "src/user/entities/user.entity";
import { UserModule } from "src/user/user.module";

@Module({
  controllers: [MeController],
  providers: [MeService],
  imports: [TypeOrmModule.forFeature([Book, User]), UserModule],
})
export class MeModule {}
