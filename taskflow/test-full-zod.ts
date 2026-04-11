import { createProjectSchema } from './src/lib/validations';

const res = createProjectSchema.safeParse({
  name: "Test Mission 1",
  description: "",
  color: "#6366f1",
  status: "active",
  team_id: "", 
  tech_stack: "", 
  repository_url: "", 
  start_date: "", 
  end_date: "", 
});

if (!res.success) {
  console.log(res.error.issues);
} else {
  console.log("Success:", res.data);
}
