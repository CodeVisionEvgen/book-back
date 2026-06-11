import { PartialType } from "@nestjs/mapped-types";
import { AddMyBookDto } from "./add-my-book.dto";

export class UpdateMyBookDto extends PartialType(AddMyBookDto) {}
