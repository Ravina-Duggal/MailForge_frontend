import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export function CustomSelect({ value, onChange, options, placeholder = "Select an option" }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (e, optionValue) => {
    e.preventDefault();
    e.stopPropagation();
    onChange(optionValue);
    setIsOpen(false);
  };

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className="custom-select-container" ref={containerRef}>
      <button
        type="button"
        className={`custom-select-trigger ${isOpen ? "custom-select-trigger--open" : ""}`}
        onClick={handleToggle}
      >
        <span className={selectedOption ? "" : "custom-select-placeholder"}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown size={16} className={`custom-select-icon ${isOpen ? "custom-select-icon--open" : ""}`} />
      </button>

      {isOpen && (
        <div className="custom-select-menu">
          <ul className="custom-select-list">
            {options.length === 0 && (
              <li className="custom-select-item" style={{ color: "var(--color-text-muted)", cursor: "default", textAlign: "center", fontSize: "0.85rem" }}>
                No options available
              </li>
            )}
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li
                  key={opt.value}
                  className={`custom-select-item ${isSelected ? "custom-select-item--selected" : ""}`}
                  onClick={(e) => handleSelect(e, opt.value)}
                >
                  <div className="custom-select-item-content">
                    {isSelected && <Check size={14} className="custom-select-check" />}
                    <span className="custom-select-item-label">{opt.label}</span>
                    {opt.badge && (
                      <span className="badge badge--system" style={{ marginLeft: 'auto', fontSize: '0.55rem' }}>
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  {opt.description && (
                    <span className="custom-select-item-description">{opt.description}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
