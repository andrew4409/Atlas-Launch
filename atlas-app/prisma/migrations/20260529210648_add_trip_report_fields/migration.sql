-- AlterTable
ALTER TABLE "itineraries" ADD COLUMN     "is_public_report" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "report_published_at" TIMESTAMP(3),
ADD COLUMN     "report_summary" TEXT,
ADD COLUMN     "report_title" TEXT;
