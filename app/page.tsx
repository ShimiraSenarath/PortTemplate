'use client'

import { Layout, Menu, Button, Typography, Row, Col, Card, Avatar } from 'antd'
import { 
  HomeOutlined, 
  UserOutlined, 
  ProjectOutlined, 
  ContactsOutlined,
  GithubOutlined,
  LinkedinOutlined,
  MailOutlined
} from '@ant-design/icons'
import { useState } from 'react'
import DemoPage from './src/pages/DemoPage'

const { Header, Content, Footer } = Layout
const { Title, Paragraph } = Typography

export default function Home() {



  return (
    <DemoPage />       
  )
}
