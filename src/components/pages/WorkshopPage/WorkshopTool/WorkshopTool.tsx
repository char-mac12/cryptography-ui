import type { Tool } from '../../../../types/tool'
import { toolComponents } from './toolRegistry';
import NoticeBox from './Shared/NoticeBox/NoticeBox';
import './WorkshopTool.css'

type WorkshopToolProps = {
    tool: Tool;
};

function WorkshopTool({ tool }: WorkshopToolProps) {
    const ToolComponent = toolComponents[tool.id];

    if (!ToolComponent) {
        return (
            <NoticeBox
                text={`The ${tool.title} tool is coming soon. Pick another tool from the list above to get started.`}
            />
        );
    }

    return <ToolComponent />;
}

export default WorkshopTool;
