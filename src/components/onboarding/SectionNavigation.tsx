import React from 'react';

interface SectionNavigationProps {
  sections: Array<{ title: string }>;
  activeSection: number;
  onSectionChange: (index: number) => void;
  isMobileView: boolean;
}

export function SectionNavigation({ sections, activeSection, onSectionChange, isMobileView }: SectionNavigationProps) {
  if (isMobileView) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 overflow-x-auto">
        <div className="flex space-x-2 min-w-max">
          {sections.map((section, index) => (
            <button
              key={index}
              onClick={() => onSectionChange(index)}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                ${activeSection === index
                  ? 'bg-content-blue text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }
              `}
            >
              {section.title.split('.')[0]}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="col-span-3 space-y-2">
      {sections.map((section, index) => (
        <button
          key={index}
          onClick={() => onSectionChange(index)}
          className={`w-full text-left p-4 rounded-lg text-sm font-medium transition-all duration-200
            ${activeSection === index ? 'bg-content-blue text-white' : 'hover:bg-gray-100'}`}
        >
          {section.title}
        </button>
      ))}
    </div>
  );
}