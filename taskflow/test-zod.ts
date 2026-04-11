import { z } from 'zod';

const schema = z.object({
  team_id: z.preprocess(
    (val) => (val === '' || val === undefined || val === 'null' ? null : val),
    z.string().uuid('Invalid team ID').optional().nullable()
  )
});

const res1 = schema.safeParse({ team_id: "" });
console.log("Empty string:", res1.success ? "Success" : res1.error.issues);

const res2 = schema.safeParse({ team_id: "null" });
console.log("String null:", res2.success ? "Success" : res2.error.issues);

const res3 = schema.safeParse({ team_id: null });
console.log("Actual null:", res3.success ? "Success" : res3.error.issues);

const res4 = schema.safeParse({});
console.log("Undefined:", res4.success ? "Success" : res4.error.issues);

const res5 = schema.safeParse({ team_id: "123" });
console.log("Invalid string:", res5.success ? "Success" : res5.error.issues);
