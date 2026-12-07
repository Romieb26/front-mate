export default function LogicTree({ node }) {
  if (node.type === 'variable') return <div className="logic-node variable-node">{node.name}</div>
  if (node.type === 'constant') return <div className="logic-node variable-node">{node.value ? 'V' : 'F'}</div>
  if (node.type === 'not')
    return (
      <div className="logic-tree-branch">
        <div className="logic-node operator-node">¬</div>
        <div className="logic-tree-child">
          <LogicTree node={node.child} />
        </div>
      </div>
    )
  return (
    <div className="logic-tree-branch">
      <div className="logic-node operator-node">{node.op}</div>
      <div className="logic-tree-children">
        <div className="logic-tree-child">
          <LogicTree node={node.left} />
        </div>
        <div className="logic-tree-child">
          <LogicTree node={node.right} />
        </div>
      </div>
    </div>
  )
}
