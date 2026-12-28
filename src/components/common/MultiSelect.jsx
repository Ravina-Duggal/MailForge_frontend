import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, X } from "lucide-react";

export function MultiSelect({ options, value, onChange, placeholder = "Select options" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  const safeValue = Array.isArray(value) ? value : [];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (e, optionValue) => {
    e.preventDefault();
    e.stopPropagation();
    const newValue = safeValue.includes(optionValue)
      ? safeValue.filter((v) => v !== optionValue)
      : [...safeValue, optionValue];
    onChange(newValue);
  };

  const removeTag = (e, optionValue) => {
    e.preventDefault();
    e.stopPropagation();
    onChange(safeValue.filter((v) => v !== optionValue));
  };

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="custom-select-container" ref={dropdownRef}>
      {/* Trigger — use div instead of button to avoid nested button issue */}
      <div
        role="button"
        tabIndex={0}
        className={`custom-select-trigger ${isOpen ? "custom-select-trigger--open" : ""}`}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setIsOpen(!isOpen); }}
        style={{ height: "auto", minHeight: "42px", padding: "8px 12px", cursor: "pointer", alignItems: "flex-start", display: "flex" }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", flex: 1, maxHeight: "120px", overflowY: "auto" }}>
          {safeValue.length > 0 ? (
            options
              .filter(opt => safeValue.includes(opt.value))
              .map(opt => (
                <span key={opt.value} className="select-tag">
                  <span className="select-tag__label">{opt.label}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    className="select-tag__remove"
                    onClick={(e) => removeTag(e, opt.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") removeTag(e, opt.value); }}
                  >
                    <X size={11} />
                  </span>
                </span>
              ))
          ) : (
            <span className="custom-select-placeholder">{placeholder}</span>
          )}
        </div>
        <ChevronDown size={16} className={`custom-select-icon ${isOpen ? "custom-select-icon--open" : ""}`} style={{ flexShrink: 0, marginTop: "2px" }} />
      </div>
 
      {isOpen && (
        <div className="custom-select-menu" style={{ padding: "8px" }}>
          <div className="multi-select__search">
            <Search size={14} />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              autoFocus
            />
          </div>
          
          <ul className="custom-select-list" style={{ maxHeight: "200px", overflowY: "auto" }}>
            {filteredOptions.length === 0 && (
              <li className="custom-select-item" style={{ color: "var(--color-text-muted)", pointerEvents: "none", padding: "8px 12px" }}>
                No items found
              </li>
            )}
            {filteredOptions.map((option) => {
              const isSelected = safeValue.includes(option.value);
              return (
                <li
                  key={option.value}
                  className={`custom-select-item ${isSelected ? "custom-select-item--selected" : ""}`}
                  onClick={(e) => toggleOption(e, option.value)}
                  style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 12px", cursor: "pointer" }}
                >
                  <input 
                    type="checkbox" 
                    checked={isSelected} 
                    readOnly
                    style={{ width: "16px", height: "16px", cursor: "pointer", pointerEvents: "none", flexShrink: 0 }}
                  />
                  <span style={{ flex: 1, fontSize: "0.85rem" }}>{option.label}</span>
                </li>
              );
            })}
          </ul>
 
          {safeValue.length > 0 && (
            <div style={{ marginTop: "6px", paddingTop: "6px", borderTop: "1px solid var(--color-border)", textAlign: "center" }}>
              <span
                role="button"
                tabIndex={0}
                style={{ fontSize: "0.75rem", color: "var(--color-primary)", cursor: "pointer" }}
                onClick={(e) => { e.stopPropagation(); onChange([]); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); onChange([]); } }}
              >
                Clear all ({safeValue.length})
              </span>
            </div>
          )}
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .multi-select__search {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 10px;
          background: var(--color-surface-hover, #f5f3f0);
          border-radius: 8px;
          margin-bottom: 6px;
          border: 1px solid var(--color-border);
        }
        .multi-select__search input {
          border: none;
          background: transparent;
          font-size: 0.85rem;
          width: 100%;
          outline: none;
          color: var(--color-text);
        }
        .multi-select__search svg {
          color: var(--color-text-muted);
          flex-shrink: 0;
        }
        .select-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: rgba(185, 107, 49, 0.06);
          color: var(--color-primary);
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 0.78rem;
          font-weight: 500;
          border: 1px solid rgba(185, 107, 49, 0.12);
          max-width: 220px;
          transition: background 0.15s, border-color 0.15s;
        }
        .select-tag:hover {
          background: rgba(185, 107, 49, 0.12);
          border-color: rgba(185, 107, 49, 0.25);
        }
        .select-tag__label {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .select-tag__remove {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          opacity: 0.5;
          transition: opacity 0.2s;
          padding: 1px;
          line-height: 1;
          flex-shrink: 0;
          border-radius: 4px;
        }
        .select-tag__remove:hover {
          opacity: 1;
          background: rgba(185, 107, 49, 0.1);
        }
      `}} />
    </div>
  );
}
