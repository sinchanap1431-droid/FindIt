
type Item = {
  id: number;
  name: string;
  location: string;
  status: string;
  category: string;
};

type ItemCardProps = {
  item: Item;
  onEdit: (item: Item) => void;
  onDelete: (id: number) => void;
};

export default function ItemCard({
  item,
  onEdit,
  onDelete,
}: ItemCardProps) {
  return (
    <article className="rounded-xl bg-white p-6 shadow-sm">
      <span
        className={`rounded-full px-3 py-1 text-sm font-semibold ${
          item.status === "Lost"
            ? "bg-red-100 text-red-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        {item.status}
      </span>

      <h3 className="mt-4 text-xl font-bold">{item.name}</h3>

      <p className="mt-2 text-slate-500">
        📍 {item.location}
      </p>

      <p className="mt-2 text-sm text-slate-400">
        Category: {item.category}
      </p>

      <button
        type="button"
        onClick={() => onEdit(item)}
        className="mt-4 mr-3 rounded-lg bg-blue-100 px-4 py-2 text-sm text-blue-700"
      >
        Edit
      </button>

      <button
        type="button"
        onClick={() => onDelete(item.id)}
        className="mt-4 rounded-lg bg-red-100 px-4 py-2 text-sm text-red-700 hover:bg-red-200"
      >
        Delete
      </button>
    </article>
  );
}
