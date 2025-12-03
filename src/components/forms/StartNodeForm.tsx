import { useState, useEffect } from 'react';
import type { StartNodeData } from '../../types/workflow';
import './FormStyles.css';

interface StartNodeFormProps {
  data: StartNodeData;
  onChange: (data: StartNodeData) => void;
}

export function StartNodeForm({ data, onChange }: StartNodeFormProps) {
  const [title, setTitle] = useState(data.title || '');
  const [metadata, setMetadata] = useState<Array<{ key: string; value: string }>>(
    Object.entries(data.metadata || {}).map(([key, value]) => ({ key, value }))
  );

  useEffect(() => {
    onChange({
      ...data,
      title,
      metadata: metadata.reduce((acc, { key, value }) => {
        if (key) acc[key] = value;
        return acc;
      }, {} as Record<string, string>),
    });
  }, [title, metadata]);

  const addMetadataField = () => {
    setMetadata([...metadata, { key: '', value: '' }]);
  };

  const updateMetadata = (index: number, field: 'key' | 'value', value: string) => {
    const updated = [...metadata];
    updated[index] = { ...updated[index], [field]: value };
    setMetadata(updated);
  };

  const removeMetadata = (index: number) => {
    setMetadata(metadata.filter((_, i) => i !== index));
  };

  return (
    <div className="node-form">
      <h3>Start Node Configuration</h3>
      
      <div className="form-group">
        <label>Start Title *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter start title"
          required
        />
      </div>

      <div className="form-group">
        <div className="form-group-header">
          <label>Metadata (Key-Value Pairs)</label>
          <button type="button" onClick={addMetadataField} className="btn-add">
            + Add
          </button>
        </div>
        {metadata.map((item, index) => (
          <div key={index} className="key-value-row">
            <input
              type="text"
              value={item.key}
              onChange={(e) => updateMetadata(index, 'key', e.target.value)}
              placeholder="Key"
            />
            <input
              type="text"
              value={item.value}
              onChange={(e) => updateMetadata(index, 'value', e.target.value)}
              placeholder="Value"
            />
            <button
              type="button"
              onClick={() => removeMetadata(index)}
              className="btn-remove"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

