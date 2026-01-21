import { useEffect, useState } from "react";
import { Mail, Phone, Edit2, Trash2, Key, X } from "lucide-react";
import Navbar from "./Navbar";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../store/store";
import { toast } from "sonner";
import { UpdateProfile } from "../api/profileApi";
import { logoutApi, resetPassword } from "../api/authApi";
import { useNavigate } from "react-router-dom";
import { logout } from "../features/authSlice";
import {
  deleteArticle,
  getArticleById,
  updateArticle,
} from "../api/articleApi";

interface articleProps {
  _id: string;
  title: string;
  content: string;
  category: string;
  tag: string;
  createdAt: Date;
  imageFile?: File | null;
  image: string | null;
}

interface userprops {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
}

export default function Profile() {
  const defaultArticle: articleProps = {
    _id: "",
    title: "",
    content: "",
    category: "",
    tag: "",
    createdAt: new Date(),
    image: null,
  };

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [articles, setArticles] = useState<articleProps[]>([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, accessToken } = useSelector((state: RootState) => state.auth);
  const defaultProfile: userprops = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
  };

  const [profile, setProfile] = useState<userprops>(
    user
      ? {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone || "",
          dateOfBirth: user.dateOfBirth || "",
        }
      : defaultProfile
  );
  const [tempProfile, setTempProfile] = useState<userprops>(defaultProfile);
  const [tempArticle, setTempArticle] = useState<articleProps>(defaultArticle);

  useEffect(() => {
    const fetchArticles = async () => {
      const response = await getArticleById(profile.id);
      console.log("Fetched articles:", response);
      if (response && response.status !== 200) {
        toast.error(
          response.data?.message ||
            "Failed to fetch articles. Please try again."
        );
        return;
      }
      setArticles(response?.data.articles || []);
    };

    fetchArticles();
  }, []);

  const handleDeleteArticle = async (id: string) => {
    if (!id) {
      toast.error("Invalid article ID!");
    }
    const response = await deleteArticle(id);
    if (response && response.status !== 200) {
      toast.error(
        response.data?.message || "Failed to delete article. Please try again."
      );
      return;
    }
    setArticles(articles.filter((article) => article._id !== id));
  };

  const handleEditArticle = (article: articleProps) => {
    setTempArticle({ ...article });
    setShowArticleModal(true);
  };

  const handleSaveArticle = async () => {
    if (
      !tempArticle.title ||
      !tempArticle.content ||
      !tempArticle.category ||
      !tempArticle.tag
    ) {
      toast.error("Please fill in all required fields!");
      return;
    }

    const formData = new FormData();

    formData.append("title", tempArticle.title);
    formData.append("content", tempArticle.content);
    formData.append("category", tempArticle.category);
    formData.append("tag", tempArticle.tag);
    if (tempArticle.imageFile) formData.append("image", tempArticle.imageFile);

    console.log("Submitting form data for article ID:", tempArticle._id);

    const response = await updateArticle(tempArticle._id, formData);
    console.log("Update response:", response);
    if (response?.status !== 200) {
      toast.error(
        response?.data?.message || "Failed to update the article. Try again."
      );
      return;
    }

    toast.success("Article updated successfully!");

    setArticles((prev) =>
      prev.map((a) => (a._id === tempArticle._id ? tempArticle : a))
    );

    setShowArticleModal(false);
  };

  const handleOpenProfileEdit = () => {
    setTempProfile({ ...profile } as userprops);
    setShowProfileModal(true);
  };

  const handleSaveProfile = async () => {
    if (
      !tempProfile?.firstName ||
      !tempProfile?.lastName ||
      !tempProfile?.phone ||
      !tempProfile?.dateOfBirth
    ) {
      toast.error("Please fill in all required fields!");
      return;
    }

    const response = await UpdateProfile(
      tempProfile.firstName,
      tempProfile.lastName,
      tempProfile.phone,
      tempProfile.dateOfBirth,
      profile?.id
    );

    if (response && response.status !== 200) {
      toast.error(
        response.data?.message || "Failed to update profile. Please try again."
      );
      return;
    }

    toast.success(response?.data.message || "Profile updated successfully!");
    setProfile(tempProfile);
    setShowProfileModal(false);
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords don't match!");
      return;
    }

    const response = await resetPassword(
      profile.id,
      passwordData.currentPassword,
      passwordData.newPassword
    );

    if (response && response.status !== 200) {
      toast.error(
        response.data?.message || "Failed to reset password. Please try again."
      );
      return;
    }
    toast.success("Password reset successfully!");
    setShowPasswordModal(false);
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const logoutButton = async () => {
    const response = await logoutApi(accessToken!);
    if (response && response.status === 200) {
      dispatch(logout());
      navigate("/register");
    } else {
      toast.error("Logout failed. Please try again.");
    }
  };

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
      <div className="min-h-screen bg-gray-900 text-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Header Card */}
          <div className="bg-gray-800 overflow-hidden mb-6 border border-gray-700 rounded-lg">
            {/* Profile Info */}
            <div className="px-8 pb-8">
              {/* Name and Title */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold mt-4">
                    {profile?.firstName} {profile?.lastName}
                  </h1>
                </div>

                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-all flex items-center gap-2"
                  >
                    <Key className="w-4 h-4" />
                    Reset Password
                  </button>
                  <button
                    onClick={handleOpenProfileEdit}
                    className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition-all flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit Profile
                  </button>
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3 text-gray-300">
                  <div className="bg-gray-700 p-2 rounded-lg">
                    <Mail className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm">{profile?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-gray-300">
                  <div className="bg-gray-700 p-2 rounded-lg">
                    <Phone className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="text-sm">{profile?.phone}</p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end ">
                <button
                  className="bg-gray-700 py-2 px-3 rounded-lg hover:bg-gray-600 transition-all"
                  onClick={logoutButton}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Articles Section Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-100">My Articles</h2>
            <p className="text-gray-400 mt-1">
              {articles.length} {articles.length === 1 ? "article" : "articles"}{" "}
              published
            </p>
          </div>

          {/* Articles List */}
          <div className="space-y-6">
            {articles?.map((article) => (
              <div
                key={article._id}
                className="flex flex-col md:flex-row bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 shadow-md hover:shadow-xl hover:border-purple-600 transition-all duration-300"
              >
                {/* Left Side - Image */}
                {article.image ? (
                  <div className="md:w-1/3 w-full mb-4 md:mb-0 md:mr-6 flex justify-center items-center">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-40 md:h-48 object-cover rounded-lg border border-gray-700"
                    />
                  </div>
                ) : (
                  <div className="md:w-1/3 w-full mb-4 md:mb-0 md:mr-6 flex justify-center items-center bg-gray-700/40 rounded-lg border border-gray-600 h-40 md:h-48">
                    <p className="text-gray-500 text-sm">No image</p>
                  </div>
                )}

                {/* Right Side - Content */}
                <div className="md:w-2/3 w-full flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-2xl font-bold text-white">
                        {article.title}
                      </h3>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditArticle(article)}
                          className="p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white transition-all duration-200"
                          title="Edit article"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(article._id)}
                          className="p-2 rounded-lg bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white transition-all duration-200"
                          title="Delete article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Tag & Category */}
                    <div className="flex flex-wrap gap-2 mb-3 text-sm">
                      <span className="bg-purple-700/30 border border-purple-600 text-purple-300 px-3 py-1 rounded-full">
                        {article.tag}
                      </span>
                      <span className="bg-blue-700/30 border border-blue-600 text-blue-300 px-3 py-1 rounded-full">
                        {article.category}
                      </span>
                    </div>

                    {/* Content */}
                    <p className="text-gray-300 leading-relaxed mb-3">
                      {article.content.length > 200
                        ? article.content.slice(0, 200) + "..."
                        : article.content}
                    </p>
                  </div>

                  {/* Footer - Date */}
                  <div className="text-sm text-gray-500 border-t border-gray-700 pt-2">
                    🗓{" "}
                    {new Date(article.createdAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
              </div>
            ))}

            {articles.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <p className="text-xl">
                  No articles found matching your criteria.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile Edit Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-8 max-w-md w-full border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Edit Profile</h2>
              <button
                onClick={() => setShowProfileModal(false)}
                className="text-gray-400 hover:text-gray-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  First Name
                </label>
                <input
                  type="text"
                  value={tempProfile?.firstName}
                  onChange={(e) =>
                    setTempProfile((prev) =>
                      prev
                        ? { ...prev, firstName: e.target.value }
                        : {
                            firstName: e.target.value,
                            lastName: "",
                            email: "",
                            phone: "",
                            dateOfBirth: "",
                          }
                    )
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Last Name
                </label>
                <input
                  type="text"
                  value={tempProfile?.lastName}
                  onChange={(e) =>
                    setTempProfile({ ...tempProfile, lastName: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 ">
                  Email
                </label>
                <p className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-gray-300">
                  {tempProfile?.email || "No email"}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={tempProfile!.phone}
                  onChange={(e) =>
                    setTempProfile({ ...tempProfile, phone: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={
                    tempProfile?.dateOfBirth
                      ? new Date(tempProfile.dateOfBirth)
                          .toISOString()
                          .split("T")[0]
                      : ""
                  }
                  onChange={(e) =>
                    setTempProfile({
                      ...tempProfile,
                      dateOfBirth: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowProfileModal(false)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                className="flex-1 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Article Edit Modal */}
      {showArticleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-8 max-w-2xl w-full border border-gray-700 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Edit Article</h2>
              <button
                onClick={() => {
                  setShowArticleModal(false);
                }}
                className="text-gray-400 hover:text-gray-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={tempArticle.title}
                  onChange={(e) =>
                    setTempArticle({ ...tempArticle, title: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Content
                </label>
                <textarea
                  value={tempArticle.content}
                  onChange={(e) =>
                    setTempArticle({ ...tempArticle, content: e.target.value })
                  }
                  rows={6}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Category
                </label>
                <select
                  value={tempArticle.category}
                  onChange={(e) =>
                    setTempArticle({ ...tempArticle, category: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {categories.map((category) => (
                    <option
                      key={category}
                      value={category}
                      className="bg-gray-800 text-gray-100"
                    >
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tag */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tag
                </label>
                <select
                  value={tempArticle.tag}
                  onChange={(e) =>
                    setTempArticle({ ...tempArticle, tag: e.target.value })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                >
                  <option value="" disabled>
                    Select tag
                  </option>
                  {tags.map((tag) => (
                    <option
                      key={tag}
                      value={tag}
                      className="bg-gray-800 text-gray-100"
                    >
                      {tag}
                    </option>
                  ))}
                </select>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Upload New Image (optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setTempArticle({
                      ...tempArticle,
                      imageFile: e.target.files ? e.target.files[0] : null,
                    })
                  }
                  className="w-full text-gray-300 file:bg-purple-600 file:text-white file:rounded-md file:px-3 file:py-1 file:border-none file:cursor-pointer"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowArticleModal(false);
                }}
                className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveArticle}
                className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-800 rounded-lg p-8 max-w-md w-full border border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Reset Password</h2>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-gray-400 hover:text-gray-200"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      currentPassword: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: e.target.value,
                    })
                  }
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-gray-100 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordData({
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                  });
                }}
                className="flex-1 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handlePasswordReset}
                className="flex-1 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition-all"
              >
                Reset Password
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
