
type Item = {
  id: number;
  name: string;
  location: string;
  status: string;
  category: string;
};

let items: Item[] = [
  {
    id: 1,
    name: "Black Wallet",
    location: "College Library",
    status: "Lost",
    category: "Personal",
  },
  {
    id: 2,
    name: "Blue Water Bottle",
    location: "Canteen",
    status: "Found",
    category: "Accessories",
  },
];

// GET: Fetch all items
export async function GET() {
  return Response.json(items);
}

// POST: Add a new item
export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.name || !data.location) {
      return Response.json(
        { message: "Name and location are required" },
        { status: 400 }
      );
    }

    const newItem: Item = {
      id: Date.now(),
      name: data.name,
      location: data.location,
      status: data.status,
      category: data.category || "Other",
    };

    items.unshift(newItem);

    return Response.json(newItem, { status: 201 });
  } catch {
    return Response.json(
      { message: "Unable to add item" },
      { status: 500 }
    );
  }
}

// DELETE: Remove an item
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    items = items.filter((item) => item.id !== Number(id));

    return Response.json({
      message: "Item deleted successfully",
    });
  } catch {
    return Response.json(
      { message: "Unable to delete item" },
      { status: 500 }
    );
  }
}
