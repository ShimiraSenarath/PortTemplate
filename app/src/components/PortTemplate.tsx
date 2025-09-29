import React, { useState, forwardRef, useImperativeHandle } from "react";
import { Input, Button, Switch, Space, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined, UpOutlined, DownOutlined } from '@ant-design/icons';

const { Text } = Typography;

type Node = {
  id: string;
  label: string;
  children?: Node[];
  level: number;
};

type PortTemplateProps = {
  initialTree: Node[];
  readOnly?: boolean;
};

const generateId = () => Math.random().toString(36).substr(2, 9);

interface NodeControlsProps {
  node: Node;
  readOnly: boolean;
  onAddChild: (parentId: string) => void;
  onAddSibling: (nodeId: string) => void;
  onDelete: (id: string) => void;
  onToggleReadOnly: (id: string) => void;
  nodeReadOnlyStates: Record<string, boolean>;
}

function NodeControls({ node, readOnly, onAddChild, onAddSibling, onDelete, onToggleReadOnly, nodeReadOnlyStates }: NodeControlsProps) {
  const isNodeReadOnly = nodeReadOnlyStates[node.id] || false;
  
  return (
    <Space size="small" style={{ marginLeft: '8px' }} className="node-controls">
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span style={{ fontSize: '12px', color: '#666' }}>Read only</span>
        <Switch 
          size="small" 
          checked={isNodeReadOnly}
          onChange={() => {
            onToggleReadOnly(node.id);
          }}
          disabled={readOnly}
        />
      </div>
      <Button 
        type="text" 
        size="small" 
        icon={<DeleteOutlined />}
        onClick={() => {
          onDelete(node.id);
        }}
        disabled={readOnly}
        style={{ color: '#ff4d4f' }}
        title="Delete"
      />
      <Button 
        type="dashed" 
        size="small" 
        icon={<PlusOutlined />}
        onClick={() => {
          onAddChild(node.id);
        }}
        disabled={readOnly}
        title="Add Child Field"
      />
    </Space>
  );
}

function renderNode(
  node: Node,
  onUpdate: (id: string, label: string) => void,
  onAddChild: (parentId: string) => void,
  onAddSibling: (nodeId: string) => void,
  onDelete: (id: string) => void,
  onToggleReadOnly: (id: string) => void,
  readOnly: boolean,
  nodeReadOnlyStates: Record<string, boolean>,
  focusedNodeId: string | null,
  setFocusedNodeId: (id: string | null) => void
) {
  const isFocused = focusedNodeId === node.id;
  const isNodeReadOnly = nodeReadOnlyStates[node.id] || false;
  
  return (
    <div key={node.id} style={{ marginBottom: '8px' }}>
      {/* Current node */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Indentation for child nodes */}
        {node.level > 0 && (
          <div style={{ 
            width: `${node.level * 20}px`, 
            height: '1px',
            borderLeft: '2px dotted #d9d9d9',
            marginRight: '8px'
          }} />
        )}
        
        <Input
          value={node.label}
          disabled={isNodeReadOnly}
          onChange={(e) => onUpdate(node.id, e.target.value)}
          onFocus={() => {
            setFocusedNodeId(node.id);
          }}
          onBlur={(e) => {
            // Don't blur if clicking on the controls
            const relatedTarget = e.relatedTarget as HTMLElement;
            if (relatedTarget && relatedTarget.closest('.node-controls')) {
              return;
            }
            setFocusedNodeId(null);
          }}
          placeholder={node.level === 0 ? "Enter port name..." : "Enter child field name..."}
          style={{
            flex: 1,
            maxWidth: '400px',
            borderColor: isFocused ? '#1890ff' : undefined,
            boxShadow: isFocused ? '0 0 0 2px rgba(24, 144, 255, 0.2)' : undefined,
            marginLeft: node.level > 0 ? '8px' : '0'
          }}
        />
        
        {isFocused && !readOnly && (
          <>
            <NodeControls
              node={node}
              readOnly={readOnly}
              onAddChild={onAddChild}
              onAddSibling={onAddSibling}
              onDelete={onDelete}
              onToggleReadOnly={onToggleReadOnly}
              nodeReadOnlyStates={nodeReadOnlyStates}
            />
          </>
        )}
      </div>
      
      {/* Render child nodes */}
      {node.children && node.children.length > 0 && (
        <div style={{ 
          marginLeft: node.level > 0 ? '20px' : '0',
          marginTop: '8px',
          borderLeft: '2px solid #e6f7ff',
          paddingLeft: '12px'
        }}>
          {node.children.map((child) =>
            renderNode(child, onUpdate, onAddChild, onAddSibling, onDelete, onToggleReadOnly, readOnly, nodeReadOnlyStates, focusedNodeId, setFocusedNodeId)
          )}
        </div>
      )}
    </div>
  );
}

export const PortTemplate = forwardRef<any, PortTemplateProps>(({
  initialTree,
  readOnly: initialReadOnly = false,
}, ref) => {
  const [tree, setTree] = useState<Node[]>(initialTree);
  const [readOnly, setReadOnly] = useState(initialReadOnly);
  const [nodeReadOnlyStates, setNodeReadOnlyStates] = useState<Record<string, boolean>>({});
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);

  // Update node label by id
  const updateNode = (id: string, label: string, nodes = tree): Node[] =>
    nodes.map((node) =>
      node.id === id
        ? { ...node, label }
        : {
            ...node,
            children: node.children ? updateNode(id, label, node.children) : [],
          }
    );

  // Add new child node under parent ID
  const addChildNode = (parentId: string, nodes = tree): Node[] => {
    return nodes.map((node) => {
      if (node.id === parentId) {
        return {
          ...node,
          children: [
            ...(node.children || []),
            { id: generateId(), label: "", level: node.level + 1 },
          ],
        };
      }
      if (node.children) {
        return {
          ...node,
          children: addChildNode(parentId, node.children)
        };
      }
      return node;
    });
  };

  // Add new sibling node at the same level
  const addSiblingNode = (nodeId: string, nodes = tree): Node[] => {
    const findParentAndAddSibling = (nodeList: Node[], targetId: string, parentList: Node[] = []): Node[] => {
      for (let i = 0; i < nodeList.length; i++) {
        if (nodeList[i].id === targetId) {
          // Found the target node, add sibling at the same level
          const newSibling = { id: generateId(), label: "", level: nodeList[i].level };
          const updatedList = [...nodeList];
          updatedList.splice(i + 1, 0, newSibling);
          return updatedList;
        }
        if (nodeList[i].children) {
          const result = findParentAndAddSibling(nodeList[i].children!, targetId, nodeList);
          if (result !== nodeList[i].children) {
            return nodeList.map(n => 
              n.id === nodeList[i].id 
                ? { ...n, children: result }
                : n
            );
          }
        }
      }
      return nodeList;
    };
    
    return findParentAndAddSibling(nodes, nodeId);
  };

  // Delete node by id
  const deleteNode = (id: string, nodes = tree): Node[] => {
    return nodes.map(node => {
      if (node.id === id) {
        // Skip this node (effectively deleting it)
        return null;
      }
      if (node.children) {
        return {
          ...node,
          children: deleteNode(id, node.children)
        };
      }
      return node;
    }).filter(node => node !== null) as Node[];
  };

  // Toggle read-only state for a specific node
  const toggleNodeReadOnly = (id: string) => {
    setNodeReadOnlyStates(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleUpdate = (id: string, label: string) => {
    setTree(updateNode(id, label));
  };
  
  const handleAddChild = (parentId: string) => {
    const newTree = addChildNode(parentId);
    setTree(newTree);
  };
  
  const handleAddSibling = (nodeId: string) => {
    setTree(addSiblingNode(nodeId));
  };
  
  const handleDelete = (id: string) => {
    setTree(deleteNode(id));
  };
  
  const handleToggleReadOnly = (id: string) => toggleNodeReadOnly(id);

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    addMainField: () => {
      setTree(prev => [...prev, { id: generateId(), label: "", level: 0 }]);
    }
  }));

  return (
    <div style={{ 
      background: '#fff', 
      borderRadius: '8px', 
      padding: '24px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
      marginBottom: '16px'
    }}>
      {/* Fields Section */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '24px',
        borderBottom: '1px solid #f0f0f0',
        paddingBottom: '16px'
      }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Fields</h3>
        <Button 
          type="text" 
          icon={<DownOutlined />}
          size="small"
        />
      </div>

      {/* Port Template Section */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '24px',
        borderBottom: '1px solid #f0f0f0',
        paddingBottom: '16px'
      }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>Port Template</h3>
        <Button 
          type="text" 
          icon={<UpOutlined />}
          size="small"
        />
      </div>

      {/* Tree structure */}
      <div style={{ minHeight: '300px' }}>
        {tree.length === 0 ? (
          // Show "Add Port" button when no items exist
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '200px',
            border: '2px dashed #d9d9d9',
            borderRadius: '8px',
            background: '#fafafa'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div
                onClick={() => setTree([{ id: generateId(), label: "", level: 0 }])}
                style={{
                  width: '120px',
                  height: '80px',
                  border: '2px dashed #1890ff',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  background: '#fff',
                  transition: 'all 0.3s ease',
                  margin: '0 auto 12px'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f0f9ff';
                  e.currentTarget.style.borderColor = '#40a9ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#fff';
                  e.currentTarget.style.borderColor = '#1890ff';
                }}
              >
                <PlusOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
              </div>
              <div style={{ color: '#666', fontSize: '14px' }}>Add Port</div>
            </div>
          </div>
        ) : (
          tree.map((node) => 
            renderNode(
              node, 
              handleUpdate, 
              handleAddChild, 
              handleAddSibling, 
              handleDelete, 
              handleToggleReadOnly, 
              readOnly, 
              nodeReadOnlyStates, 
              focusedNodeId, 
              setFocusedNodeId
            )
          )
        )}
      </div>

      {/* Bottom buttons */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'flex-end', 
        gap: '12px',
        marginTop: '24px',
        borderTop: '1px solid #f0f0f0',
        paddingTop: '16px'
      }}>
        <Button>Back</Button>
        <Button type="primary">Save</Button>
      </div>
    </div>
  );
});
