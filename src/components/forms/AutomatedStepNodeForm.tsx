import { useState, useEffect } from 'react';
import type { AutomatedStepNodeData, Automation } from '../../types/workflow';
import { mockApi } from '../../api/mockApi';
import './FormStyles.css';

interface AutomatedStepNodeFormProps {
  data: AutomatedStepNodeData;
  onChange: (data: AutomatedStepNodeData) => void;
}

export function AutomatedStepNodeForm({ data, onChange }: AutomatedStepNodeFormProps) {
  const [title, setTitle] = useState(data.title || '');
  const [actionId, setActionId] = useState(data.actionId || '');
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [actionParams, setActionParams] = useState<Record<string, string>>(
    data.actionParams || {}
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAutomations();
  }, []);

  useEffect(() => {
    onChange({
      ...data,
      title,
      actionId,
      actionParams,
    });
  }, [title, actionId, actionParams]);

  const loadAutomations = async () => {
    setLoading(true);
    try {
      const automationsList = await mockApi.getAutomations();
      setAutomations(automationsList);
      if (automationsList.length > 0 && !actionId) {
        setActionId(automationsList[0].id);
      }
    } catch (error) {
      console.error('Failed to load automations:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectedAutomation = automations.find(a => a.id === actionId);

  const updateParam = (paramName: string, value: string) => {
    setActionParams({
      ...actionParams,
      [paramName]: value,
    });
  };

  return (
    <div className="node-form">
      <h3>Automated Step Node Configuration</h3>
      
      <div className="form-group">
        <label>Title *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter step title"
          required
        />
      </div>

      <div className="form-group">
        <label>Action</label>
        {loading ? (
          <div>Loading actions...</div>
        ) : (
          <select
            value={actionId}
            onChange={(e) => {
              setActionId(e.target.value);
              setActionParams({});
            }}
          >
            <option value="">Select an action</option>
            {automations.map((automation) => (
              <option key={automation.id} value={automation.id}>
                {automation.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedAutomation && selectedAutomation.params.length > 0 && (
        <div className="form-group">
          <label>Action Parameters</label>
          {selectedAutomation.params.map((param) => (
            <div key={param} className="form-group">
              <label className="param-label">{param}</label>
              <input
                type="text"
                value={actionParams[param] || ''}
                onChange={(e) => updateParam(param, e.target.value)}
                placeholder={`Enter ${param}`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

