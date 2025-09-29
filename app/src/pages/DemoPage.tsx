import React, { useRef } from "react";
import { Layout } from 'antd';
import { PortTemplate } from "../components/PortTemplate";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import DocumentsSection from "../components/DocumentsSection";

type Node = {
  id: string;
  label: string;
  children?: Node[];
  level: number;
};

const initialTree: Node[] = [];

const { Content } = Layout;

export default function DemoPage() {
  const portTemplateRef = useRef<any>(null);

  const handleAddMainField = () => {
    if (portTemplateRef.current) {
      portTemplateRef.current.addMainField();
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header />
      <Layout>
        <Sidebar onAddMainField={handleAddMainField} />
        <Content style={{ 
          padding: '24px',
          background: '#f5f5f5',
          overflow: 'auto',
          display: 'flex',
          gap: '24px'
        }}>
          {/* Main Content Area */}
          <div style={{ flex: 1 }}>
            <PortTemplate ref={portTemplateRef} initialTree={initialTree} />
            <DocumentsSection />
          </div>
          
         
        </Content>
      </Layout>
    </Layout>
  );
}
