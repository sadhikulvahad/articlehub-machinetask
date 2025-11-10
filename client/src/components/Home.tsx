import { useEffect, useState } from "react";
import { Plus, ThumbsUp, ThumbsDown, X } from "lucide-react";
import Navbar from "./Navbar";
import {
  getAllArticles,
  createArticle,
  likeArticle,
  dislikeArticle,
} from "../api/articleApi";
import type { RootState } from "../store/store";
import { useSelector } from "react-redux";
import { toast } from "sonner";

interface articleProps {
  _id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  date: Date;
  likes?: number[];
  dislikes?: number[];
  image : string | null
}

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState("All");
  const [articles, setArticles] = useState<articleProps[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<articleProps | null>(
    null
  );
  const [newArticle, setNewArticle] = useState({
    title: "",
    content: "",
    category: "",
    tag: "",
    image: null as File | null,
  });
  const { user } = useSelector((state: RootState) => state.auth);
  const fetchArticles = async () => {
    const data = await getAllArticles(selectedCategory, selectedTag);
    console.log(data);
    setArticles(data || []);
  };

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory, selectedTag]);

  const handleCreate = async () => {
    const formData = new FormData();
    formData.append("title", newArticle.title);
    formData.append("content", newArticle.content);
    formData.append("category", newArticle.category);
    formData.append("tag", newArticle.tag);
    formData.append("authorId", user!._id);
    if (newArticle.image) formData.append("image", newArticle.image);

    const result = await createArticle(formData);
    if (result?.status !== 201) {
      toast.error(result?.data?.message || "Error creating article");
      return;
    } else {
      setShowCreateModal(false);
      fetchArticles();
    }
  };

  const handleArticleClick = (article: articleProps) => {
    setSelectedArticle(article);
    setShowViewModal(true);
  };

  const handleLike = async () => {
    if (!selectedArticle) return;

    const result = await likeArticle(selectedArticle._id, user!._id);
    if (result?.status !== 200) {
      toast.error(result?.data?.message || "Error liking article");
    } else {
      const updated = result.data.article;
      setSelectedArticle(updated);
    }
    // Update local state
  };

  const handleDislike = async () => {
    if (!selectedArticle) return;

    const result = await dislikeArticle(selectedArticle._id, user!._id);
    if (result?.status !== 200) {
      toast.error(result?.data?.message || "Error liking article");
    } else {
      const updated = result.data.article;
      setSelectedArticle(updated);
    }

    // Update local state
  };

  const filteredArticles = articles.filter((article: articleProps) =>
    article.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const categories = [
    "News",
    "Blog",
    "Tutorial",
    "Opinion",
    "Case Study",
    "Announcement",
  ];
  const tags = [
    "Technology",
    "Finance",
    "Sports",
    "Health",
    "Education",
    "Travel",
  ];

  return (
    <>
      <Navbar />

      <div className="bg-gray-900 min-h-screen w-screen  text-white px-32 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-4xl font-bold">Articles</h2>

          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-500"
          >
            <Plus size={18} /> Create Article
          </button>
        </div>

        {/* Search + Filters */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search..."
            className="bg-gray-800 px-4 py-2 rounded w-full"
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            className="bg-gray-800 px-4 py-2 rounded"
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="All">Category</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <select
            className="bg-gray-800 px-4 py-2 rounded"
            onChange={(e) => setSelectedTag(e.target.value)}
          >
            <option value="All">Tag</option>
            {tags.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Article List */}
        <div className="grid gap-4">
          {filteredArticles.map((article: articleProps) => (
            <div
              key={article._id}
              className="bg-gray-800 p-6 rounded-lg cursor-pointer hover:bg-gray-700 transition"
              onClick={() => handleArticleClick(article)}
            >
              <h3 className="text-2xl font-semibold">{article.title}</h3>
              <p className="text-gray-400">{article.category}</p>
              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <ThumbsUp size={14} /> {article.likes?.length || 0}
                </span>
                <span className="flex items-center gap-1">
                  <ThumbsDown size={14} /> {article.dislikes?.length || 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Article Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg w-96">
            <h2 className="text-xl font-bold mb-4">Create Article</h2>

            <input
              className="bg-gray-700 w-full p-2 rounded mb-2"
              placeholder="Title"
              onChange={(e) =>
                setNewArticle({ ...newArticle, title: e.target.value })
              }
            />

            <textarea
              className="bg-gray-700 w-full p-2 rounded mb-2"
              placeholder="Content"
              onChange={(e) =>
                setNewArticle({ ...newArticle, content: e.target.value })
              }
            />

            <select
              className="bg-gray-700 w-full p-2 rounded mb-2"
              onChange={(e) =>
                setNewArticle({ ...newArticle, category: e.target.value })
              }
            >
              <option>Category</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <select
              className="bg-gray-700 w-full p-2 rounded mb-2"
              onChange={(e) =>
                setNewArticle({ ...newArticle, tag: e.target.value })
              }
            >
              <option>Tag</option>
              {tags.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>

            <input
              type="file"
              className="mb-2"
              onChange={(e) =>
                setNewArticle({
                  ...newArticle,
                  image: e.target.files?.[0] || null,
                })
              }
            />

            <div className="flex gap-2">
              <button
                onClick={handleCreate}
                className="bg-green-600 flex-1 p-2 rounded hover:bg-green-500"
              >
                Create
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="bg-gray-600 flex-1 p-2 rounded hover:bg-gray-500"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Article Modal */}
      {showViewModal && selectedArticle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 p-6 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-3xl font-bold mb-2">
                  {selectedArticle.title}
                </h2>
                <div className="flex gap-4 text-sm text-gray-400">
                  <span className="bg-blue-600 px-2 py-1 rounded">
                    {selectedArticle.category}
                  </span>
                  {selectedArticle.tags && selectedArticle.tags.length > 0 && (
                    <span className="bg-green-600 px-2 py-1 rounded">
                      {selectedArticle.tags[0]}
                    </span>
                  )}
                </div>
                {selectedArticle.image && (
                  <div className="my-4">
                    <img
                      src={selectedArticle.image}
                      alt={selectedArticle.title}
                      className="w-full max-h-80 object-cover rounded-lg border border-gray-700"
                    />
                  </div>
                )}
              </div>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mb-6 text-gray-300 whitespace-pre-wrap">
              {selectedArticle.content}
            </div>

            <div className="flex gap-4 items-center pt-4 border-t border-gray-700">
              <button
                onClick={handleLike}
                className={`flex items-center gap-2 px-4 py-2 rounded transition ${
                  selectedArticle.likes?.length
                    ? "bg-blue-600 hover:bg-blue-500"
                    : "bg-gray-700 hover:bg-gray-600"
                }`}
              >
                <ThumbsUp size={18} />
                <span>{selectedArticle.likes?.length || 0}</span>
              </button>
              <button
                onClick={handleDislike}
                className={`flex items-center gap-2 px-4 py-2 rounded transition ${
                  selectedArticle.dislikes?.length
                    ? "bg-red-600 hover:bg-red-500"
                    : "bg-gray-700 hover:bg-gray-600"
                }`}
              >
                <ThumbsDown size={18} />
                <span>{selectedArticle.dislikes?.length || 0}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
