# Exercise directory

[Free Exercise DB](https://github.com/yuhonas/free-exercise-db/tree/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1) provides 897 public domain records under the [Unlicense](https://github.com/yuhonas/free-exercise-db/blob/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1/LICENSE). From the repository root, run `python3 scripts/import-exercises.py /path/to/free-exercise-db/dist/exercises.json` to regenerate the shared offline and REST catalogue. Images are excluded. Gym Buddy supplies the missing instructions for Iron Cross and Side Jackknife.

GET `/v1/directory` returns searchable metadata. GET `/v1/directory/:id` returns the complete record including instructions. IDs are the original case-sensitive source IDs. The public reference directory is independent of published workout prescriptions. Inclusion here does not grant automatic plan or substitution eligibility.
