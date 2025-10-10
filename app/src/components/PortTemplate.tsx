import React, { useState, forwardRef, useImperativeHandle, useEffect } from "react";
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

interface ConnectionLinesProps {
  tree: Node[];
  nodePositions: Record<string, { x: number; y: number }>;
}

function ConnectionLines({ tree, nodePositions }: ConnectionLinesProps) {
  const renderConnections = (node: Node, parentId?: string) => {
    const connections: JSX.Element[] = [];

    // Render connection from parent to current node
    if (parentId && nodePositions[parentId] && nodePositions[node.id]) {
      const parent = nodePositions[parentId];
      const child = nodePositions[node.id];

      // Calculate positions - start from left corner of parent
      const parentLeftX = parent.x; // Left edge of parent field
      const parentCenterY = parent.y + 20; // Half height of input field
      const childLeftX = child.x; // Left edge of child field
      const childCenterY = child.y + 20; // Half height of child field

      connections.push(
        <g key={`connection-${parentId}-${node.id}`}>
          {/* Vertical line from parent left edge down to child level */}
          <line
            x1={parentLeftX}
            y1={parentCenterY}
            x2={parentLeftX}
            y2={childCenterY}
            stroke="#d9d9d9"
            strokeWidth="1"
            strokeDasharray="4,4"
          />
          {/* Horizontal line from parent left edge to child left edge */}
          <line
            x1={parentLeftX}
            y1={childCenterY}
            x2={childLeftX}
            y2={childCenterY}
            stroke="#d9d9d9"
            strokeWidth="1"
            strokeDasharray="4,4"
          />
        </g>
      );
    }

    // For 0th level nodes, add a vertical line from the top
    if (node.level === 0 && nodePositions[node.id]) {
      const nodePos = nodePositions[node.id];
      const nodeLeftX = nodePos.x;
      const nodeCenterY = nodePos.y + 20;

      connections.push(
        <g key={`root-line-${node.id}`}>
          {/* Vertical line from top to 0th level node */}
          <line
            x1={nodeLeftX}
            y1={0}
            x2={nodeLeftX}
            y2={nodeCenterY}
            stroke="#d9d9d9"
            strokeWidth="1"
            strokeDasharray="4,4"
          />
        </g>
      );
    }

    // Recursively render connections for children
    if (node.children) {
      node.children.forEach(child => {
        connections.push(...renderConnections(child, node.id));
      });
    }

    return connections;
  };

  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1
      }}
    >
      {tree.map(node => renderConnections(node)).flat()}
    </svg>
  );
}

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
  setFocusedNodeId: (id: string | null) => void,
  setNodePositions: React.Dispatch<React.SetStateAction<Record<string, { x: number; y: number }>>>
) {
  const isFocused = focusedNodeId === node.id;
  const isNodeReadOnly = nodeReadOnlyStates[node.id] || false;
  
  return (
    <div key={node.id} style={{ marginBottom: '8px' }}>
      {/* Current node */}
      <div 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          marginLeft: node.level > 0 ? `${node.level * 60}px` : '0'
        }}
        ref={(el) => {
          if (el) {
            requestAnimationFrame(() => {
              const rect = el.getBoundingClientRect();
              const containerRect = el.closest('.port-template-container')?.getBoundingClientRect();
              if (containerRect) {
                // Get the position of the input field within the container
                const inputElement = el.querySelector('input');
                if (inputElement) {
                  const inputRect = inputElement.getBoundingClientRect();
                  setNodePositions(prev => ({
                    ...prev,
                    [node.id]: {
                      x: inputRect.left - containerRect.left,
                      y: inputRect.top - containerRect.top
                    }
                  }));
                } else {
                  setNodePositions(prev => ({
                    ...prev,
                    [node.id]: {
                      x: rect.left - containerRect.left,
                      y: rect.top - containerRect.top
                    }
                  }));
                }
              }
            });
          }
        }}
      >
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
            boxShadow: isFocused ? '0 0 0 2px rgba(24, 144, 255, 0.2)' : undefined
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
        <div style={{ marginTop: '8px' }}>
          {node.children.map((child) =>
            renderNode(child, onUpdate, onAddChild, onAddSibling, onDelete, onToggleReadOnly, readOnly, nodeReadOnlyStates, focusedNodeId, setFocusedNodeId, setNodePositions)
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
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});

  // Recalculate positions when tree changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setNodePositions(prev => ({ ...prev }));
    }, 100);
    
    return () => clearTimeout(timer);
  }, [tree]);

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
      <div className="port-template-container" style={{ 
        minHeight: '300px',
        position: 'relative',
        padding: '20px'
      }}>
        {/* Connection Lines */}
        <ConnectionLines tree={tree} nodePositions={nodePositions} />
        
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
              setFocusedNodeId,
              setNodePositions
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
