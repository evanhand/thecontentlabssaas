import React, { useState } from 'react';
import { MessageSquare, Instagram, Zap, Lightbulb, Bot, Rocket, FileText, ArrowRight } from 'lucide-react';
import ScriptCard from '../components/conversion/ScriptCard';
import AutomationCard from '../components/conversion/AutomationCard';
import TacticCard from '../components/conversion/TacticCard';
import { 
  inboundDmReplies, 
  outboundDmStarters, 
  objectionHandlers,
  instagramAutomations,
  tiktokWorkarounds,
  commentTriggers,
  followUpSequences,
  storySequences,
  dmFunnelPlays,
  leadMagnetTemplates
} from '../data/conversionData';

const ConversionStrategies = () => {
  const [activeTab, setActiveTab] = useState('scripts');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedScript, setExpandedScript] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpand = (id: string) => {
    setExpandedScript(expandedScript === id ? null : id);
  };

  const renderScripts = () => {
    return (
      <div className="space-y-8">
        {/* Inbound DM Replies */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <MessageSquare className="mr-2 h-5 w-5 text-content-blue" />
            Inbound DM Replies
          </h3>
          <p className="text-gray-600">
            Use these templates when someone reaches out after seeing your CTA in a reel or story.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {inboundDmReplies.map((script) => (
              <ScriptCard 
                key={script.id}
                script={script}
                isExpanded={expandedScript === script.id}
                isCopied={copiedId === script.id}
                onCopy={() => handleCopy(script.id, script.content)}
                onToggle={() => toggleExpand(script.id)}
              />
            ))}
          </div>
        </div>

        {/* Outbound DM Starters */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <ArrowRight className="mr-2 h-5 w-5 text-content-purple" />
            Outbound DM Starters
          </h3>
          <p className="text-gray-600">
            Scripts for following up with poll voters, story viewers, or people who comment.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {outboundDmStarters.map((script) => (
              <ScriptCard 
                key={script.id}
                script={script}
                isExpanded={expandedScript === script.id}
                isCopied={copiedId === script.id}
                onCopy={() => handleCopy(script.id, script.content)}
                onToggle={() => toggleExpand(script.id)}
              />
            ))}
          </div>
        </div>

        {/* Objection Handlers */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <Lightbulb className="mr-2 h-5 w-5 text-content-orange" />
            Objection Handlers
          </h3>
          <p className="text-gray-600">
            Short, bold lines to respond when people raise common objections.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {objectionHandlers.map((script) => (
              <ScriptCard 
                key={script.id}
                script={script}
                isExpanded={expandedScript === script.id}
                isCopied={copiedId === script.id}
                onCopy={() => handleCopy(script.id, script.content)}
                onToggle={() => toggleExpand(script.id)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderAutomations = () => {
    return (
      <div className="space-y-8">
        {/* Instagram DM Automation */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <Instagram className="mr-2 h-5 w-5 text-pink-500" />
            Instagram DM Automation
          </h3>
          <p className="text-gray-600">
            Step-by-step flows using ManyChat to respond to keywords.
          </p>
          
          <div className="grid grid-cols-1 gap-4">
            {instagramAutomations.map((automation) => (
              <AutomationCard 
                key={automation.id}
                automation={automation}
                isExpanded={expandedScript === automation.id}
                isCopied={copiedId === automation.id}
                onCopy={() => handleCopy(automation.id, automation.content || automation.example || '')}
                onToggle={() => toggleExpand(automation.id)}
              />
            ))}
          </div>
        </div>

        {/* TikTok DM Workaround */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <Zap className="mr-2 h-5 w-5 text-black" />
            TikTok DM Workaround
          </h3>
          <p className="text-gray-600">
            Since TikTok doesn't allow real DM automation, here's how to simulate it.
          </p>
          
          <div className="grid grid-cols-1 gap-4">
            {tiktokWorkarounds.map((automation) => (
              <AutomationCard 
                key={automation.id}
                automation={automation}
                isExpanded={expandedScript === automation.id}
                isCopied={copiedId === automation.id}
                onCopy={() => handleCopy(automation.id, automation.content || automation.example || '')}
                onToggle={() => toggleExpand(automation.id)}
              />
            ))}
          </div>
        </div>

        {/* Comment Trigger Flows */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <MessageSquare className="mr-2 h-5 w-5 text-content-blue" />
            Comment Trigger Flows
          </h3>
          <p className="text-gray-600">
            Caption examples that prompt viewers to comment specific keywords.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {commentTriggers.map((automation) => (
              <ScriptCard 
                key={automation.id}
                script={automation}
                isExpanded={expandedScript === automation.id}
                isCopied={copiedId === automation.id}
                onCopy={() => handleCopy(automation.id, automation.content)}
                onToggle={() => toggleExpand(automation.id)}
              />
            ))}
          </div>
        </div>

        {/* Follow-Up Sequences */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <ArrowRight className="mr-2 h-5 w-5 text-content-purple" />
            Follow-Up Sequences
          </h3>
          <p className="text-gray-600">
            2–3 lightweight messages for leads who ghost or stop replying.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {followUpSequences.map((automation) => (
              <ScriptCard 
                key={automation.id}
                script={automation}
                isExpanded={expandedScript === automation.id}
                isCopied={copiedId === automation.id}
                onCopy={() => handleCopy(automation.id, automation.content)}
                onToggle={() => toggleExpand(automation.id)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderTactics = () => {
    return (
      <div className="space-y-8">
        {/* Story Sequences */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <Instagram className="mr-2 h-5 w-5 text-content-blue" />
            Story Sequences
          </h3>
          <p className="text-gray-600">
            Plug-and-play story flows with 3–4 slides designed to trigger DMs.
          </p>
          
          <div className="grid grid-cols-1 gap-4">
            {storySequences.map((tactic) => (
              <TacticCard 
                key={tactic.id}
                tactic={tactic}
                isExpanded={expandedScript === tactic.id}
                isCopied={copiedId === tactic.id}
                onCopy={() => handleCopy(tactic.id, JSON.stringify(tactic.sections, null, 2))}
                onToggle={() => toggleExpand(tactic.id)}
              />
            ))}
          </div>
        </div>

        {/* DM Funnel Plays */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <Rocket className="mr-2 h-5 w-5 text-content-orange" />
            DM Funnel Plays
          </h3>
          <p className="text-gray-600">
            Full mini-systems to convert followers into leads and calls.
          </p>
          
          <div className="grid grid-cols-1 gap-4">
            {dmFunnelPlays.map((tactic) => (
              <TacticCard 
                key={tactic.id}
                tactic={tactic}
                isExpanded={expandedScript === tactic.id}
                isCopied={copiedId === tactic.id}
                onCopy={() => handleCopy(tactic.id, JSON.stringify(tactic.sections, null, 2))}
                onToggle={() => toggleExpand(tactic.id)}
              />
            ))}
          </div>
        </div>

        {/* Lead Magnet Templates */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-content-navy flex items-center">
            <Lightbulb className="mr-2 h-5 w-5 text-content-purple" />
            Lead Magnet Templates
          </h3>
          <p className="text-gray-600">
            Examples of free value offers that get DMs flowing.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leadMagnetTemplates.map((tactic) => (
              <ScriptCard 
                key={tactic.id}
                script={tactic}
                isExpanded={expandedScript === tactic.id}
                isCopied={copiedId === tactic.id}
                onCopy={() => handleCopy(tactic.id, tactic.content)}
                onToggle={() => toggleExpand(tactic.id)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="space-y-8">
          {/* Header Section */}
          <section className="relative">
            <div className="bg-gradient-to-br from-content-navy via-content-navy/90 to-content-navy/80 rounded-2xl shadow-xl p-8 text-white overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-10"></div>
              <div className="relative z-10">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="p-3 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <h1 className="text-3xl font-bold text-white">Conversion Strategies</h1>
                </div>
                <p className="text-xl text-white/90 max-w-2xl">
                  Turn views into conversations, and conversations into booked calls with these proven strategies.
                </p>
                <div className="mt-6 flex flex-wrap gap-4">
                  <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20 flex items-center">
                    <Instagram className="h-4 w-4 mr-2" />
                    <span className="text-sm">Instagram DM Flows</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20 flex items-center">
                    <Zap className="h-4 w-4 mr-2" />
                    <span className="text-sm">TikTok Workarounds</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20 flex items-center">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    <span className="text-sm">Comment Triggers</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20 flex items-center">
                    <Lightbulb className="h-4 w-4 mr-2" />
                    <span className="text-sm">Lead Magnets</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Tabs */}
          <section>
            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
              <div className="flex border-b border-gray-200">
                <button
                  className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-all duration-200 ${
                    activeTab === 'scripts'
                      ? 'text-content-blue border-b-2 border-content-blue'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveTab('scripts')}
                >
                  <div className="flex items-center justify-center">
                    <FileText className="h-4 w-4 mr-2" />
                    <span>Scripts</span>
                  </div>
                </button>
                <button
                  className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-all duration-200 ${
                    activeTab === 'automations'
                      ? 'text-content-blue border-b-2 border-content-blue'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveTab('automations')}
                >
                  <div className="flex items-center justify-center">
                    <Bot className="h-4 w-4 mr-2" />
                    <span>Automations</span>
                  </div>
                </button>
                <button
                  className={`flex-1 py-4 px-6 text-center font-medium text-sm transition-all duration-200 ${
                    activeTab === 'tactics'
                      ? 'text-content-blue border-b-2 border-content-blue'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={() => setActiveTab('tactics')}
                >
                  <div className="flex items-center justify-center">
                    <Rocket className="h-4 w-4 mr-2" />
                    <span>Tactics</span>
                  </div>
                </button>
              </div>

              <div className="p-6">
                {activeTab === 'scripts' && renderScripts()}
                {activeTab === 'automations' && renderAutomations()}
                {activeTab === 'tactics' && renderTactics()}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ConversionStrategies;