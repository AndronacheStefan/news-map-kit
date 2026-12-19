import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(18);
Config.setEnforceAudioTrack(true); // always ship an AAC track, silent for review cuts
Config.setChromiumOpenGlRenderer('angle'); // WebGL for the globe on Windows
Config.setOverwriteOutput(true);
