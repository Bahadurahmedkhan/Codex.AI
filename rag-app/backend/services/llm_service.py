"""
LLM (Large Language Model) service for handling model initialization and management.
"""
import logging
from typing import Optional
from langchain_huggingface import HuggingFacePipeline, HuggingFaceEndpoint
from transformers import pipeline, AutoTokenizer, AutoModelForSeq2SeqLM, AutoModelForCausalLM
from config import Config

logger = logging.getLogger(__name__)

class LLMService:
    """Service for managing LLM initialization and operations."""
    
    def __init__(self):
        self.llm = None
        self._initialize_llm()
    
    def _initialize_llm(self) -> None:
        """Initialize the LLM with fallback options."""
        self.llm = self._try_flan_models() or self._try_gpt2() or self._try_huggingface_endpoint()
        
        if self.llm is None:
            logger.error("Failed to initialize any LLM model")
        else:
            logger.info("LLM initialized successfully")
    
    def _try_flan_models(self) -> Optional[HuggingFacePipeline]:
        """Try to initialize FLAN-T5 models."""
        for model_name in Config.LLM_MODELS:
            try:
                logger.info(f"Initializing local FLAN-T5 model: {model_name}...")
                
                tokenizer = AutoTokenizer.from_pretrained(model_name)
                model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
                
                pipe = pipeline(
                    "text2text-generation",
                    model=model,
                    tokenizer=tokenizer,
                    **Config.get_llm_config()
                )
                
                llm = HuggingFacePipeline(pipeline=pipe)
                logger.info(f"✅ Local FLAN-T5 ({model_name}) LLM initialized successfully!")
                return llm
                
            except Exception as e:
                logger.warning(f"⚠️  Could not initialize {model_name}: {e}")
                continue
        
        return None
    
    def _try_gpt2(self) -> Optional[HuggingFacePipeline]:
        """Try to initialize GPT-2 as fallback."""
        try:
            logger.info("Trying local GPT-2 pipeline...")
            
            model_name = Config.FALLBACK_MODEL
            tokenizer = AutoTokenizer.from_pretrained(model_name)
            model = AutoModelForCausalLM.from_pretrained(model_name)
            
            # Add padding token if it doesn't exist
            if tokenizer.pad_token is None:
                tokenizer.pad_token = tokenizer.eos_token
            
            pipe = pipeline(
                "text-generation",
                model=model,
                tokenizer=tokenizer,
                max_new_tokens=100,
                temperature=0.7,
                return_full_text=False,
                pad_token_id=tokenizer.eos_token_id,
                do_sample=True,
                top_p=0.9,
                top_k=50,
                repetition_penalty=1.2
            )
            
            llm = HuggingFacePipeline(pipeline=pipe)
            logger.info("✅ Local GPT-2 LLM initialized successfully!")
            return llm
            
        except Exception as e:
            logger.warning(f"⚠️  Could not initialize local GPT-2: {e}")
            return None
    
    def _try_huggingface_endpoint(self) -> Optional[HuggingFaceEndpoint]:
        """Try HuggingFace Endpoint as last resort."""
        try:
            logger.info("Trying HuggingFace Endpoint with GPT-2...")
            
            llm = HuggingFaceEndpoint(
                repo_id=Config.FALLBACK_MODEL,
                temperature=0.7,
                max_new_tokens=150,
                huggingfacehub_api_token=Config.HUGGINGFACE_API_TOKEN
            )
            
            logger.info("✅ HuggingFace Endpoint GPT-2 LLM initialized successfully!")
            return llm
            
        except Exception as e:
            logger.error(f"❌ Could not initialize HuggingFace Endpoint: {e}")
            return None
    
    def get_llm(self):
        """Get the initialized LLM instance."""
        return self.llm
    
    def is_ready(self) -> bool:
        """Check if LLM is ready for use."""
        return self.llm is not None
