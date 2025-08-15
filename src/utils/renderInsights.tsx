import React from 'react';

// Helper function to render insights objects
export const renderInsights = (insights: any) => {
  if (!insights) return null;
  
  // If insights is a string, just return it
  if (typeof insights === 'string') {
    // Try to parse as JSON first
    try {
      const parsed = JSON.parse(insights);
      // If parsing succeeds, recursively call renderInsights with the parsed data
      return renderInsights(parsed);
    } catch (e) {
      // If parsing fails, render as plain text
      return (
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <p className="text-gray-700 whitespace-pre-wrap">{insights}</p>
        </div>
      );
    }
  }
  
  // If insights is an array, map through it
  if (Array.isArray(insights)) {
    return (
      <div className="space-y-4">
        {insights.map((item, index) => (
          <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
            {item.data_evidence && (
              <div className="mb-3">
                <h4 className="text-sm font-medium text-gray-700 mb-1">Data Evidence:</h4>
                <p className="text-sm text-gray-600">
                  {typeof item.data_evidence === 'object' && item.data_evidence !== null
                    ? JSON.stringify(item.data_evidence)
                    : item.data_evidence}
                </p>
              </div>
            )}
            {item.winning_element && (
              <div className="mb-3">
                <h4 className="text-sm font-medium text-gray-700 mb-1">Winning Element:</h4>
                <p className="text-sm text-gray-600">
                  {typeof item.winning_element === 'object' && item.winning_element !== null
                    ? JSON.stringify(item.winning_element)
                    : item.winning_element}
                </p>
              </div>
            )}
            {item.strategic_implication && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-1">Strategic Implication:</h4>
                <p className="text-sm text-gray-600">
                  {typeof item.strategic_implication === 'object' && item.strategic_implication !== null
                    ? JSON.stringify(item.strategic_implication)
                    : item.strategic_implication}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }
  
  // If insights is an object, render its properties
  return (
    <div className="space-y-4">
      {Object.entries(insights).map(([key, value], index) => (
        <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
          <h4 className="font-medium text-gray-700 mb-2">{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h4>
          {typeof value === 'object' ? (
            <div className="space-y-2">
              {value && typeof value === 'object' && Object.entries(value as object).map(([subKey, subValue], subIndex) => (
                <div key={subIndex}>
                  <h5 className="text-sm font-medium text-gray-600 mb-1">{subKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</h5>
                  <p className="text-sm text-gray-600">
                    {typeof subValue === 'string' 
                      ? subValue 
                      : typeof subValue === 'object' && subValue !== null && 'name' in subValue 
                        ? (typeof subValue.name === 'string' ? subValue.name : JSON.stringify(subValue.name))
                        : JSON.stringify(subValue)
                    }
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-700">{value as string}</p>
          )}
        </div>
      ))}
    </div>
  );
};