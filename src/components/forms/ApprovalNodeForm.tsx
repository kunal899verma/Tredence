import { useState, useEffect } from 'react';
import type { ApprovalNodeData } from '../../types/workflow';
import './FormStyles.css';

interface ApprovalNodeFormProps {
  data: ApprovalNodeData;
  onChange: (data: ApprovalNodeData) => void;
}

export function ApprovalNodeForm({ data, onChange }: ApprovalNodeFormProps) {
  const [title, setTitle] = useState(data.title || '');
  const [approverRole, setApproverRole] = useState(data.approverRole || '');
  const [autoApproveThreshold, setAutoApproveThreshold] = useState(
    data.autoApproveThreshold?.toString() || ''
  );

  useEffect(() => {
    onChange({
      ...data,
      title,
      approverRole,
      autoApproveThreshold: autoApproveThreshold ? Number(autoApproveThreshold) : undefined,
    });
  }, [title, approverRole, autoApproveThreshold]);

  return (
    <div className="node-form">
      <h3>Approval Node Configuration</h3>
      
      <div className="form-group">
        <label>Title *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter approval title"
          required
        />
      </div>

      <div className="form-group">
        <label>Approver Role</label>
        <select
          value={approverRole}
          onChange={(e) => setApproverRole(e.target.value)}
        >
          <option value="">Select role</option>
          <option value="Manager">Manager</option>
          <option value="HRBP">HRBP</option>
          <option value="Director">Director</option>
          <option value="VP">VP</option>
          <option value="CEO">CEO</option>
        </select>
      </div>

      <div className="form-group">
        <label>Auto-Approve Threshold</label>
        <input
          type="number"
          value={autoApproveThreshold}
          onChange={(e) => setAutoApproveThreshold(e.target.value)}
          placeholder="Enter threshold (0-100)"
          min="0"
          max="100"
        />
        <small>Automatically approve if score is above this threshold</small>
      </div>
    </div>
  );
}

