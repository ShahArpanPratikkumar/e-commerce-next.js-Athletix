import { Star } from "lucide-react";
import { connectToDatabase } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { AdminDeleteReviewButton } from "@/components/admin/AdminDeleteReviewButton";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectToDatabase();
  const reviews = await Review.find()
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        Customer Reviews
      </h1>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Comment</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reviews.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-slate-500"
                >
                  No reviews yet.
                </td>
              </tr>
            ) : (
              reviews.map((r) => {
                const prod = r.product as unknown as { name?: string } | null;
                const usr = r.user as unknown as {
                  name?: string;
                  email?: string;
                } | null;
                return (
                  <tr key={r._id.toString()}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {prod?.name ?? "Deleted Product"}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {usr?.name ?? "User"} ({usr?.email ?? ""})
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {r.rating}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate text-slate-600">
                      {r.comment}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <AdminDeleteReviewButton reviewId={r._id.toString()} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
