import mongoose, { Schema, models } from "mongoose";

const TodoSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    userEmail: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Todo = models.Todo || mongoose.model("Todo", TodoSchema);
export default Todo;
