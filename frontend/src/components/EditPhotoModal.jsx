import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { photoService } from '../services/photoService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useAppContext';

export default function EditPhotoModal({ photo, categories, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    location: '',
    isPublic: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (photo) {
      setForm({
        title: photo.title || '',
        description: photo.description || '',
        categoryId: photo.categoryId ? String(photo.categoryId) : '',
        location: photo.location || '',
        isPublic: Boolean(photo.isPublic),
      });
    }
  }, [photo]);

  if (!photo) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Photo title is required.');
      return;
    }
    setSaving(true);
    try {
      const res = await photoService.updatePhoto(photo.id, {
        title: form.title.trim(),
        description: form.description.trim(),
        categoryId: Number(form.categoryId),
        location: form.location.trim(),
        isPublic: form.isPublic,
      });
      toast.success('Photograph details updated.');
      onSaved(res.data);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-charcoal-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-beige-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-beige-100 flex items-center justify-between">
          <h3 className="font-serif text-2xl font-semibold text-charcoal-900">Edit Photograph</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-charcoal-700 hover:bg-beige-50 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Photo Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Category *
              </label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm bg-white"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Kyoto, Japan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm resize-none"
            />
          </div>

          <label className="flex items-center gap-3 p-3 rounded-xl bg-ivory border border-beige-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublic}
              onChange={(e) => setForm({ ...form, isPublic: e.target.checked })}
              className="w-4 h-4 accent-charcoal-900 rounded"
            />
            <div>
              <p className="text-sm font-medium text-charcoal-900">Display in Public Portfolio</p>
              <p className="text-xs text-charcoal-700/75">
                Private photographs remain visible only to you and studio administrators.
              </p>
            </div>
          </label>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-beige-200 text-sm font-medium text-charcoal-700 hover:bg-beige-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition inline-flex items-center gap-2 disabled:opacity-60"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
