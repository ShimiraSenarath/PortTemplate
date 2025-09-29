import React from 'react';
import { Layout, Input, Avatar, Button } from 'antd';
import { SearchOutlined, QuestionCircleOutlined, SettingOutlined } from '@ant-design/icons';

const { Header: AntHeader } = Layout;

export default function Header() {
  return (
    <AntHeader 
      style={{ 
        background: '#722ed1', 
        padding: '0 24px', 
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px'
      }}
    >
      <div style={{ flex: 1, maxWidth: '600px', margin: '0 auto' }}>
        <Input
          placeholder="Search within portfolio"
          prefix={<SearchOutlined />}
          style={{
            borderRadius: '20px',
            height: '40px',
            fontSize: '14px',
            background: '#fff'
          }}
        />
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Button 
          type="text" 
          icon={<QuestionCircleOutlined />}
          style={{ fontSize: '16px', color: '#fff' }}
        />
        <Button 
          type="text" 
          icon={<SettingOutlined />}
          style={{ fontSize: '16px', color: '#fff' }}
        />
        <Avatar 
          style={{ 
            backgroundColor: '#52c41a', 
            color: '#fff',
            fontWeight: 'bold'
          }}
        >
          PV
        </Avatar>
      </div>
    </AntHeader>
  );
}
