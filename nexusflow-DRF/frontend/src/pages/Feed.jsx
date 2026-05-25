import React from 'react'
import { motion } from 'framer-motion'
import CreatePost from '../components/feed/CreatePost'
import FeedList from '../components/feed/FeedList'
import StoriesBar from '../components/stories/StoriesBar'

export default function Feed() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <StoriesBar />
      <CreatePost />
      <FeedList />
    </motion.div>
  )
}