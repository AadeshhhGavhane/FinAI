import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

// We'll create the Groq client with the user's API key

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    const apiKey = formData.get('apiKey') as string;
    
    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required. Please configure your profile.' },
        { status: 400 }
      );
    }

    // Convert to Buffer and create a proper file object
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
    
    // Create a File-like object with proper name and type
    const fileForGroq = new File([audioBuffer], 'recording.webm', {
      type: 'audio/webm'
    });
    
    // Create Groq client with user's API key
    const groq = new Groq({
      apiKey: apiKey,
    });

    // Transcribe the audio using Groq's Whisper model
    const transcription = await groq.audio.transcriptions.create({
      file: fileForGroq,
      model: "whisper-large-v3-turbo",
      prompt: "Financial transaction, money, expense, income, amount, category",
      response_format: "verbose_json",
      language: "en",
      temperature: 0.0,
    });

    return NextResponse.json({ 
      text: transcription.text,
      confidence: 0.9 // Default confidence since segments might not be available
    });
  } catch (error) {
    console.error('Transcription error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Transcription failed' },
      { status: 500 }
    );
  }
}
