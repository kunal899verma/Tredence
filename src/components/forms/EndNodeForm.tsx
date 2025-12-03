import { useState, useEffect } from 'react';
import type { EndNodeData } from '../../types/workflow';
import './FormStyles.css';

interface EndNodeFormProps {
  data: EndNodeData;
  onChange: (data: EndNodeData) => void;
}

export function EndNodeForm({ data, onChange }: EndNodeFormProps) {
  const [endMessage, setEndMessage] = useState(data.endMessage || '');
  const [summaryFlag, setSummaryFlag] = useState(data.summaryFlag || false);

  useEffect(() => {
    onChange({
      ...data,
      endMessage,
      summaryFlag,
    });
  }, [endMessage, summaryFlag]);

  return (
    <div className="node-form">
      <h3>End Node Configuration</h3>
      
      <div className="form-group">
        <label>End Message</label>
        <textarea
          value={endMessage}
          onChange={(e) => setEndMessage(e.target.value)}
          placeholder="Enter completion message"
          rows={3}
        />
      </div>

      <div className="form-group">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={summaryFlag}
            onChange={(e) => setSummaryFlag(e.target.checked)}
          />
          <span>Generate Summary</span>
        </label>
        <small>Include a summary report when workflow completes</small>
      </div>
    </div>
  );
}

