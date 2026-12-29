import type { ComponentType } from 'react';
import CaesarTool from './Tools/CipherTools/CaesarTool/CaesarTool';
import VigenereTool from './Tools/CipherTools/VigenereTool/VigenereTool';
import AtbashTool from './Tools/CipherTools/AtbashTool/AtbashTool';
import ROT13Tool from './Tools/CipherTools/Rot13Tool/Rot13Tool';
import AffineTool from './Tools/CipherTools/AffineTool/AffineTool';
import RailFenceTool from './Tools/CipherTools/RailFenceTool/RailFenceTool';
import PlayfairTool from './Tools/CipherTools/PlayfairTool/PlayfairTool';
import BaconTool from './Tools/CipherTools/BaconTool/BaconTool';
import MorseTool from './Tools/EncodingTools/MorseTool/MorseTool';
import PolybiusTool from './Tools/EncodingTools/PolybiusTool/PolybiusTool';
import NatoPhoneticTool from './Tools/EncodingTools/NatoPhoneticTool/NatoPhoneticTool';
import TapCodeTool from './Tools/EncodingTools/TapCodeTool/TapCodeTool';

// Single source of truth for which catalog entries have a working tool.
// Add a tool here once it is ready and the catalog, selector and header
// counts pick it up automatically.
export const toolComponents: Record<string, ComponentType> = {
    "caesar": CaesarTool,
    "vigenere": VigenereTool,
    "atbash": AtbashTool,
    "rot13": ROT13Tool,
    "affine": AffineTool,
    "rail-fence": RailFenceTool,
    "playfair": PlayfairTool,
    "bacon": BaconTool,
    "morse": MorseTool,
    "polybius": PolybiusTool,
    "nato-phonetic": NatoPhoneticTool,
    "tap-code": TapCodeTool,
    // "semaphore": SemaphoreTool,
    // "enigma": EnigmaTool,
};

export function isToolAvailable(id: string): boolean {
    return id in toolComponents;
}
