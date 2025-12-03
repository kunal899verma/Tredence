import { useState, useEffect } from 'react';
import type { TaskNodeData } from '../../types/workflow';
import './FormStyles.css';

interface TaskNodeFormProps {
  data: TaskNodeData;
  onChange: (data: TaskNodeData) => void;
}

export function TaskNodeForm({ data, onChange }: TaskNodeFormProps) {
  const [title, setTitle] = useState(data.title || '');
  const [description, setDescription] = useState(data.description || '');
  const [assignee, setAssignee] = useState(data.assignee || '');
  const [dueDate, setDueDate] = useState(data.dueDate || '');
  const [customFields, setCustomFields] = useState<Array<{ key: string; value: string }>>(
    Object.entries(data.customFields || {}).map(([key, value]) => ({ key, value }))
  );

  useEffect(() => {
    onChange({
      ...data,
      title,
      description,
      assignee,
      dueDate,
      customFields: customFields.reduce((acc, { key, value }) => {
        if (key) acc[key] = value;
        return acc;
      }, {} as Record<string, string>),
    });
  }, [title, description, assignee, dueDate, customFields]);

  const addCustomField = () => {
    setCustomFields([...customFields, { key: '', value: '' }]);
  };

  const updateCustomField = (index: number, field: 'key' | 'value', value: string) => {
    const updated = [...customFields];
    updated[index] = { ...updated[index], [field]: value };
    setCustomFields(updated);
  };

  const removeCustomField = (index: number) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  return (
    <div className="node-form">
      <h3>Task Node Configuration</h3>
      
      <div className="form-group">
        <label>Title *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title"
          required
        />
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter task description"
          rows={3}
        />
      </div>

      <div className="form-group">
        <label>Assignee</label>
        <input
          type="text"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Enter assignee name"
        />
      </div>

      <div className="form-group">
        <label>Due Date</label>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      <div className="form-group">
        <div className="form-group-header">
          <label>Custom Fields (Key-Value)</label>
          <button type="button" onClick={addCustomField} className="btn-add">
            + Add
          </button>
        </div>
        {customFields.map((item, index) => (
          <div key={index} className="key-value-row">
            <input
              type="text"
              value={item.key}
              onChange={(e) => updateCustomField(index, 'key', e.target.value)}
              placeholder="Key"
            />
            <input
              type="text"
              value={item.value}
              onChange={(e) => updateCustomField(index, 'value', e.target.value)}
              placeholder="Value"
            />
            <button
              type="button"
              onClick={() => removeCustomField(index)}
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

