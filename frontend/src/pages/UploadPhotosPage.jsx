import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ImagePlus, Loader2, MapPin, Tag, UploadCloud, X } from 'lucide-react';
import { categoryService } from '../services/platformService';
import { photoService } from '../services/photoService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useAppContext';
import { formatFileSize } from '../utils/formatters';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export default function UploadPhotosPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    location: '',
    isPublic: false,
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    categoryService.getCategories().then((res) => {
      const list = res.data || [];
      setCategories(list);
      if (list.length > 0) {
        setForm((prev) => ({ ...prev, categoryId: prev.categoryId || String(list[0].id) }));
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateAndSelectFile = (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXTENSIONS.includes(ext) && !ALLOWED_TYPES.includes(file.type)) {
      toast.error('Unsupported format. Please select a JPG, JPEG, PNG, or WEBP photograph.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      toast.error('File is too large. Maximum allowed size is 10 MB.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));

    if (!form.title.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
      setForm((prev) => ({ ...prev, title: cleanName }));
    }
  };

  const clearSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    validateAndSelectFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a photograph to upload.');
      return;
    }
    if (!form.title.trim() || form.title.trim().length < 2) {
      toast.error('Please provide a photo title (at least 2 characters).');
      return;
    }
    if (!form.categoryId) {
      toast.error('Please select a photography category.');
      return;
    }

    const fd = new FormData();
    fd.append('file', selectedFile);
    fd.append('title', form.title.trim());
    fd.append('description', form.description.trim());
    fd.append('categoryId', form.categoryId);
    fd.append('location', form.location.trim());
    fd.append('isPublic', String(form.isPublic));

    setUploading(true);
    setUploadProgress(0);
    try {
      await photoService.uploadPhoto(fd, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      toast.success('Photograph uploaded and archived securely.');
      navigate('/dashboard/my-photos');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to upload photograph.'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-beige-500 font-medium">
          Digital Archive
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900 mt-1">
          Upload Photograph
        </h1>
        <p className="text-sm text-charcoal-700/80 mt-1.5">
          Supported formats: JPG, JPEG, PNG, and WEBP (maximum 10 MB). Private uploads stay restricted to your account.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-beige-200 p-6 sm:p-8 shadow-card space-y-6"
      >
        {/* Drag & Drop Zone */}
        {!selectedFile ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-10 sm:p-14 text-center cursor-pointer transition ${
              dragActive
                ? 'border-charcoal-900 bg-beige-100/60'
                : 'border-beige-300 bg-ivory/70 hover:border-charcoal-900'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
            />
            <div className="w-14 h-14 rounded-2xl bg-white border border-beige-200 flex items-center justify-center mx-auto mb-4 shadow-xs">
              <ImagePlus className="w-6 h-6 text-charcoal-900" />
            </div>
            <p className="font-serif text-2xl font-medium text-charcoal-900">
              Drag &amp; drop your photograph here
            </p>
            <p className="text-sm text-charcoal-700/75 mt-1">
              or <span className="underline underline-offset-4 font-medium text-charcoal-900">browse computer files</span>
            </p>
            <p className="text-xs uppercase tracking-wider text-charcoal-700/60 mt-4">
              JPG · JPEG · PNG · WEBP · Up to 10 MB
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-beige-200 bg-ivory p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-start">
            <img
              src={previewUrl}
              alt="Selected photograph preview"
              className="w-full sm:w-52 h-44 object-cover rounded-xl border border-beige-200 bg-white"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Ready to upload</span>
                  </p>
                  <p className="text-sm font-medium text-charcoal-900 truncate">{selectedFile.name}</p>
                  <p className="text-xs text-charcoal-700/75 mt-0.5">
                    {formatFileSize(selectedFile.size)} · {selectedFile.type || 'Image'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearSelection}
                  className="p-1.5 rounded-lg border border-beige-200 bg-white text-charcoal-700 hover:text-red-600 transition"
                  title="Remove selected file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 text-xs font-medium underline underline-offset-4 text-charcoal-800 hover:text-charcoal-900"
              >
                Choose a different photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => validateAndSelectFile(e.target.files?.[0])}
              />
            </div>
          </div>
        )}

        {/* Metadata Form */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Photo Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Morning Mist Over Kyoto"
              className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Photography Category *
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-charcoal-700/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm bg-white"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Location
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-charcoal-700/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, Country or Studio"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Camera notes, lighting story, or session context..."
              className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm resize-none"
            />
          </div>
        </div>

        <label className="flex items-start gap-3 p-4 rounded-xl bg-ivory border border-beige-200 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isPublic}
            onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
            className="w-4 h-4 mt-0.5 accent-charcoal-900 rounded"
          />
          <div>
            <p className="text-sm font-medium text-charcoal-900">Publish to Public Portfolio</p>
            <p className="text-xs text-charcoal-700/75 mt-0.5">
              Leave unchecked to keep this photograph completely private inside your personal archive.
            </p>
          </div>
        </label>

        {uploading && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-charcoal-700">
              <span>Uploading photograph...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-beige-100 overflow-hidden">
              <div
                className="h-full bg-charcoal-900 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard/my-photos')}
            className="px-5 py-3 rounded-xl border border-beige-200 text-sm font-medium text-charcoal-700 hover:bg-beige-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={uploading}
            className="px-6 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition inline-flex items-center gap-2 disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <UploadCloud className="w-4 h-4" />
            )}
            <span>{uploading ? 'Uploading...' : 'Upload Photograph'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
