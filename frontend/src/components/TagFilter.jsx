import { useEffect, useState } from "react";
import { tagService } from "../services/tagService";

function TagFilter({ onTagsChange, selectedTags = [] }) {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadTags() {
      setLoading(true);
      try {
        const tagsData = await tagService.getAllTags();
        setTags(tagsData);
      } catch (error) {
        console.error("Failed to load tags:", error);
      } finally {
        setLoading(false);
      }
    }

    loadTags();
  }, []);

  const handleTagToggle = (tagId) => {
    const nextTags = selectedTags.includes(tagId)
      ? selectedTags.filter((id) => id !== tagId)
      : [...selectedTags, tagId];
    onTagsChange(nextTags);
  };

  if (loading) {
    return <div className="text-sm text-muted">Loading tags...</div>;
  }

  if (!tags.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => {
        const selected = selectedTags.includes(tag.id);
        return (
          <button
            key={tag.id}
            className={`rounded-full border px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] transition ${
              selected ? "text-white shadow-lg" : "bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
            onClick={() => handleTagToggle(tag.id)}
            style={{
              borderColor: tag.color,
              backgroundColor: selected ? tag.color : undefined
            }}
            type="button"
          >
            {tag.name}
          </button>
        );
      })}
    </div>
  );
}

export default TagFilter;
