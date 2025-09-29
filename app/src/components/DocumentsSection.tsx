import React from 'react';
import { Button, Typography } from 'antd';
import { PlusOutlined, DownOutlined } from '@ant-design/icons';

const { Text } = Typography;

export default function DocumentsSection() {
  return (
    <div style={{
      background: '#fff',
      borderRadius: '8px',
      padding: '16px',
      marginTop: '16px',
      border: '1px solid #f0f0f0'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <Text style={{ fontSize: '16px', fontWeight: '500' }}>Documents</Text>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button 
            type="primary" 
            icon={<PlusOutlined />}
            size="small"
          >
            Add
          </Button>
          <Button 
            type="text" 
            icon={<DownOutlined />}
            size="small"
          />
        </div>
      </div>
    </div>
  );
}
