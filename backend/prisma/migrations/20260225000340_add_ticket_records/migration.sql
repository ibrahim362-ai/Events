-- CreateTable
CREATE TABLE "TicketRecord" (
    "id" SERIAL NOT NULL,
    "purchaseId" INTEGER NOT NULL,
    "ticketUuid" TEXT NOT NULL,
    "qrCodeData" TEXT NOT NULL,
    "isUsed" BOOLEAN NOT NULL DEFAULT false,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TicketRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TicketRecord_ticketUuid_key" ON "TicketRecord"("ticketUuid");

-- AddForeignKey
ALTER TABLE "TicketRecord" ADD CONSTRAINT "TicketRecord_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "Purchase"("id") ON DELETE CASCADE ON UPDATE CASCADE;
