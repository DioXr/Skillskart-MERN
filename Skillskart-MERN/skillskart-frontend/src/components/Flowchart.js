// src/components/Flowchart.js
import React, { useEffect, useState } from 'react';
import ReactFlow, { Background, Controls } from 'reactflow';
import 'reactflow/dist/style.css';
import { useNavigate, useParams } from 'react-router-dom'; // Import hooks

const Flowchart = ({ roadmap }) => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const navigate = useNavigate();
  const { languageId } = useParams();

  useEffect(() => {
    if (!roadmap) return;

    const initialNodes = [];
    const initialEdges = [];
    let yPos = 0;
    let lastNodeId = null;

    roadmap.modules.forEach((module, moduleIndex) => {
      const moduleId = `module-${moduleIndex}`;
      initialNodes.push({
        id: moduleId,
        data: { label: module.title },
        position: { x: 250, y: yPos },
        style: { background: '#00796b', color: 'white', fontWeight: 'bold' },
        type: 'input', // Module nodes are inputs/groups
      });

      if (lastNodeId) {
        initialEdges.push({ id: `e-${lastNodeId}-${moduleId}`, source: lastNodeId, target: moduleId, animated: true });
      }
      lastNodeId = moduleId;
      yPos += 80;

      module.topics.forEach((topic, topicIndex) => {
        const topicId = `topic-${moduleIndex}-${topicIndex}`;
        initialNodes.push({
          id: topicId,
          // Add the actual topic ID to the node's data for navigation
          data: { label: topic.title, topicId: topic.id },
          position: { x: 250, y: yPos },
          type: 'default',
        });

        initialEdges.push({ id: `e-${moduleId}-${topicId}`, source: moduleId, target: topicId });
        yPos += 60;
      });
      yPos += 40;
    });

    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [roadmap]);

  // This function handles the click event on a node
  const handleNodeClick = (event, node) => {
    // Check if the clicked node has a topicId in its data
    if (node.data.topicId) {
      navigate(`/roadmap/${languageId}/${node.data.topicId}`);
    }
  };

  return (
    <div style={{ height: '80vh', width: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodeClick={handleNodeClick} // <-- Add the click handler here
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
};

export default Flowchart;