'use client';

import { Fragment, useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface DropdownOption {
  value: string | number;
  label: string;
  icon?: string;
}

interface DropdownProps {
  label?: string;
  value: string | number | undefined;
  onChange: (value: string | number) => void;
  options: DropdownOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export default function Dropdown({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  className = '',
  icon,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [maxHeight, setMaxHeight] = useState(240);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const handleSelect = (optionValue: string | number) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      // Use setTimeout to ensure the dropdown is rendered before measuring
      setTimeout(() => {
        if (buttonRef.current) {
          const buttonRect = buttonRef.current.getBoundingClientRect();
          const viewportHeight = window.innerHeight;
          const spaceBelow = viewportHeight - buttonRect.bottom;
          const spaceAbove = buttonRect.top;
          
          const defaultMaxHeight = 240; // max-h-60 in pixels
          const minHeight = 120; // Minimum height for dropdown
          
          // Calculate available space with some padding
          const availableBelow = spaceBelow - 20;
          const availableAbove = spaceAbove - 20;

          // Determine direction and max height
          if (availableBelow < minHeight && availableAbove > availableBelow) {
            // Open upward if not enough space below and more space above
            setOpenUpward(true);
            setMaxHeight(Math.min(defaultMaxHeight, Math.max(minHeight, availableAbove)));
          } else {
            // Open downward (default)
            setOpenUpward(false);
            setMaxHeight(Math.min(defaultMaxHeight, Math.max(minHeight, availableBelow)));
          }
        }
      }, 10);
    } else {
      setOpenUpward(false);
      setMaxHeight(240);
    }
  }, [isOpen]);

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
          {icon}
          {label}
        </label>
      )}

      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={`relative w-full bg-white border-2 border-gray-200 rounded-xl shadow-sm pl-4 pr-10 py-3 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
            disabled ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'hover:border-gray-300'
          }`}
        >
          <span className="flex items-center">
            {selectedOption ? (
              <>
                {selectedOption.icon && <span className="mr-2">{selectedOption.icon}</span>}
                <span className="block truncate">{selectedOption.label}</span>
              </>
            ) : (
              <span className="block truncate text-gray-400">{placeholder}</span>
            )}
          </span>
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <ChevronDown
              className={`h-5 w-5 text-gray-400 transition-transform ${isOpen ? 'transform rotate-180' : ''}`}
              aria-hidden="true"
            />
          </span>
        </button>

        {isOpen && (
          <>
            {/* Backdrop */}
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />

            {/* Dropdown menu */}
            <div 
              ref={dropdownRef}
              style={{ maxHeight: `${maxHeight}px` }}
              className={`absolute z-20 w-full rounded-xl bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none overflow-auto ${
                openUpward ? 'bottom-full mb-2' : 'top-full mt-2'
              }`}
            >
              <div className="py-1">
                {options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={`relative w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      value === option.value
                        ? 'bg-blue-50 text-blue-900 font-medium'
                        : 'text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center">
                        {option.icon && <span className="mr-2">{option.icon}</span>}
                        <span className="block truncate">{option.label}</span>
                      </span>
                      {value === option.value && (
                        <Check className="h-5 w-5 text-blue-600" aria-hidden="true" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
