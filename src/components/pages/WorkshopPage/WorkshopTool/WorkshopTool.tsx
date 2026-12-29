import type { Tool } from '../../../../types/tool'
import { toolComponents } from './toolRegistry';
import { isToolAvailable } from './availableTools';
import NoticeBox from './Shared/NoticeBox/NoticeBox';
import './WorkshopTool.css'

type WorkshopToolProps = {
    tool: Tool;
};

function WorkshopTool({ tool }: WorkshopToolProps) {
    if (!isToolAvailable(tool.id)) {
        return (
            <NoticeBox
                text={`The ${tool.title} tool is coming soon. Pick another tool from the list above to get started.`}
            />
        );
    }

    const ToolComponent = toolComponents[tool.id];

    return <ToolComponent />;
}

export default WorkshopTool;
