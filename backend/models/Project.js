import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  name: String,
  description: String,
  technologies: [String],
  link: String,
  image: String
});

export default mongoose.model("Project", projectSchema);
