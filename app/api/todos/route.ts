import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Todo from "@/models/Todo";


// CREATE + READ
export async function POST(req: Request) {
  await connectDB();
  const { title, userEmail } = await req.json();
  const todo = await Todo.create({ title, userEmail });
  return NextResponse.json(todo);
}

export async function GET(req: Request) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");

  const todos = await Todo.find({ userEmail: email });
  return NextResponse.json(todos);
}

// UPDATE
export async function PUT(req: Request) {
  await connectDB();
  const { id, completed } = await req.json();

  const todo = await Todo.findByIdAndUpdate(
    id,
    { completed },
    { new: true }
  );

  return NextResponse.json(todo);
}

// DELETE
export async function DELETE(req: Request) {
  await connectDB();
  const { id } = await req.json();

  await Todo.findByIdAndDelete(id);
  return NextResponse.json({ message: "Todo deleted" });
}
