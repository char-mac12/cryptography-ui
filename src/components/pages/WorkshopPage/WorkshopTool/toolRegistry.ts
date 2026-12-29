import type { ComponentType } from 'react';
import type { AvailableToolId } from './availableTools';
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
import ColumnarTool from './Tools/CipherTools/ColumnarTool/ColumnarTool';
import EnigmaTool from './Tools/CipherTools/EnigmaTool/EnigmaTool';
import PigpenTool from './Tools/CipherTools/PigpenTool/PigpenTool';
import BookCipherTool from './Tools/CipherTools/BookCipherTool/BookCipherTool';
import AsciiTool from './Tools/EncodingTools/AsciiTool/AsciiTool';
import BinaryTool from './Tools/EncodingTools/BinaryTool/BinaryTool';
import Base64Tool from './Tools/EncodingTools/Base64Tool/Base64Tool';
import SemaphoreTool from './Tools/EncodingTools/SemaphoreTool/SemaphoreTool';
import AutokeyTool from './Tools/CipherTools/AutokeyTool/AutokeyTool';
import BeaufortTool from './Tools/CipherTools/BeaufortTool/BeaufortTool';
import KeywordSubstitutionTool from './Tools/CipherTools/KeywordSubstitutionTool/KeywordSubstitutionTool';
import ScytaleTool from './Tools/CipherTools/ScytaleTool/ScytaleTool';
import HillTool from './Tools/CipherTools/HillTool/HillTool';
import BifidTool from './Tools/CipherTools/BifidTool/BifidTool';
import FourSquareTool from './Tools/CipherTools/FourSquareTool/FourSquareTool';
import AdfgvxTool from './Tools/CipherTools/AdfgvxTool/AdfgvxTool';
import A1Z26Tool from './Tools/EncodingTools/A1Z26Tool/A1Z26Tool';
import BrailleTool from './Tools/EncodingTools/BrailleTool/BrailleTool';
import Base32Tool from './Tools/EncodingTools/Base32Tool/Base32Tool';
import UrlEncodingTool from './Tools/EncodingTools/UrlEncodingTool/UrlEncodingTool';
import BaudotTool from './Tools/EncodingTools/BaudotTool/BaudotTool';
import PhoneKeypadTool from './Tools/EncodingTools/PhoneKeypadTool/PhoneKeypadTool';
import RunningKeyTool from './Tools/CipherTools/RunningKeyTool/RunningKeyTool';
import DoubleTranspositionTool from './Tools/CipherTools/DoubleTranspositionTool/DoubleTranspositionTool';
import StraddlingCheckerboardTool from './Tools/CipherTools/StraddlingCheckerboardTool/StraddlingCheckerboardTool';
import TurningGrilleTool from './Tools/CipherTools/TurningGrilleTool/TurningGrilleTool';
import JeffersonWheelTool from './Tools/CipherTools/JeffersonWheelTool/JeffersonWheelTool';

// The component for each tool in availableTools.ts. The Record type makes a
// tool listed there without a component (or vice versa) a compile error.
export const toolComponents: Record<AvailableToolId, ComponentType> = {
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
    "columnar-transposition": ColumnarTool,
    "enigma": EnigmaTool,
    "ascii": AsciiTool,
    "binary": BinaryTool,
    "base64": Base64Tool,
    "semaphore": SemaphoreTool,
    "pigpen": PigpenTool,
    "book-cipher": BookCipherTool,
    "autokey": AutokeyTool,
    "beaufort": BeaufortTool,
    "keyword-substitution": KeywordSubstitutionTool,
    "scytale": ScytaleTool,
    "hill": HillTool,
    "bifid": BifidTool,
    "four-square": FourSquareTool,
    "adfgvx": AdfgvxTool,
    "a1z26": A1Z26Tool,
    "braille": BrailleTool,
    "base32": Base32Tool,
    "url-encoding": UrlEncodingTool,
    "baudot": BaudotTool,
    "phone-keypad": PhoneKeypadTool,
    "running-key": RunningKeyTool,
    "double-transposition": DoubleTranspositionTool,
    "straddling-checkerboard": StraddlingCheckerboardTool,
    "turning-grille": TurningGrilleTool,
    "jefferson-wheel": JeffersonWheelTool,
};
