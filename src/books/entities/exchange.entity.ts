import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("exchange")
export class Exchange {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "int", name: "requester_id" })
  requesterId: number;

  @Column({ type: "int", name: "owner_id" })
  ownerId: number;

  @Column({ type: "uuid", name: "requested_book_id" })
  requestedBookId: string;

  @Column({ type: "uuid", name: "offered_book_id", nullable: true })
  offeredBookId: string | null;

  @Column({ type: "varchar", length: 20, default: "PENDING" })
  status: string;

  @Column({ type: "timestamp", name: "processed_at", nullable: true })
  processedAt: Date | null;
}
