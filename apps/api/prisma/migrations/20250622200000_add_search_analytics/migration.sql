-- CreateTable
CREATE TABLE "searches" (
    "id" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "items" JSONB NOT NULL,
    "winner" TEXT NOT NULL,
    "cartTotal" INTEGER NOT NULL,
    "savings" INTEGER NOT NULL,
    "fastestPlatform" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "searches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "searches_createdAt_idx" ON "searches"("createdAt");

-- CreateIndex
CREATE INDEX "searches_pincode_idx" ON "searches"("pincode");
