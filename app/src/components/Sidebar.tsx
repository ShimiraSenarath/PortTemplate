import React, { useState } from 'react';
import { Tabs, Typography, Select, Button } from 'antd';
import { FilterOutlined, InfoCircleOutlined, PlusOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface SidebarProps {
  onAddMainField?: () => void;
}

export default function Sidebar({ onAddMainField }: SidebarProps) {
  const [activeTab, setActiveTab] = useState('details');


  return (
    <div style={{
      width: '100%',
      background: '#fafafa',
      borderRight: '1px solid #f0f0f0',
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Tab Labels Row */}
      <div style={{
        display: 'flex',
        width: '100%',
        background: '#fff',
        borderBottom: '1px solid #f0f0f0'
      }}>
        <button
          onClick={() => setActiveTab('filter')}
          style={{
            flex: 1,
            padding: '16px',
            border: 'none',
            background: activeTab === 'filter' ? '#e6f7ff' : '#fff',
            borderBottom: activeTab === 'filter' ? '2px solid #1890ff' : '2px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '14px',
            color: activeTab === 'filter' ? '#1890ff' : '#666'
          }}
        >
          <FilterOutlined />
          Filter
        </button>
        <button
          onClick={() => setActiveTab('details')}
          style={{
            flex: 1,
            padding: '16px',
            border: 'none',
            background: activeTab === 'details' ? '#e6f7ff' : '#fff',
            borderBottom: activeTab === 'details' ? '2px solid #1890ff' : '2px solid transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            fontSize: '14px',
            color: activeTab === 'details' ? '#1890ff' : '#666'
          }}
        >
          <InfoCircleOutlined />
          Details
        </button>
      </div>

      {/* Tab Content */}
      <div style={{
        flex: 1,
        padding: '16px',
        overflow: 'auto'
      }}>
        {activeTab === 'filter' && (
          <div>
            <Text style={{ color: '#666', fontSize: '14px' }}>
              Filter options will be available here.
            </Text>
          </div>
        )}
        
        {activeTab === 'details' && (
          <div>
            <div style={{ 
              display: 'flex',  
              alignItems: 'center',
              marginBottom: '12px',
              padding: '8px 0',
              borderBottom: '1px solid #f0f0f0'
            }}>
              <Text style={{ fontSize: '12px', color: '#666', fontWeight: '500', width: '100px' }}>
                Catalog ID:
              </Text>
              <Text style={{ fontSize: '12px', color: '#333', fontWeight: '400' }}>
                c7
              </Text>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center',
              marginBottom: '12px',
              padding: '8px 0',
              borderBottom: '1px solid #f0f0f0'
            }}>
              <Text style={{ fontSize: '12px', color: '#666', fontWeight: '500', width: '100px' }}>
                Type:
              </Text>
              <Text style={{ fontSize: '12px', color: '#333', fontWeight: '400' }}>
                Computer
              </Text>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center',
              marginBottom: '16px',
              padding: '8px 0',
              borderBottom: '1px solid #f0f0f0'
            }}>
              <Text style={{ fontSize: '12px', color: '#666', fontWeight: '500', width: '100px' }}>
                Model:
              </Text>
              <Select
                defaultValue="Camera"
                style={{ width: '250px' }}
                size="small"
                options={[
                  { value: 'Camera', label: 'Camera' },
                  { value: 'Microphone', label: 'Microphone' },
                  { value: 'Speaker', label: 'Speaker' },
                  { value: 'Display', label: 'Display' },
                  { value: 'Keyboard', label: 'Keyboard' },
                  { value: 'Mouse', label: 'Mouse' }
                ]}
              />
            </div>
            
            {/* Add Button */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center',
              marginTop: '20px'
            }}>
              <Button 
                type="primary" 
                icon={<PlusOutlined />}
                size="small"
                onClick={onAddMainField}
                style={{
                  borderRadius: '20px',
                  padding: '4px 16px',
                  height: '32px'
                }}
              >
                Add
              </Button>
            </div>
            
          </div>
        )}
      </div>
    </div>
  );
}
