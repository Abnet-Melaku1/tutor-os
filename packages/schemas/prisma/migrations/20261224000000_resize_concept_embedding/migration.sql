-- The column was never filled, so changing its size loses nothing.
ALTER TABLE "Concept" ALTER COLUMN "embedding" TYPE vector(384);
