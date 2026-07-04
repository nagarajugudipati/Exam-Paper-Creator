@echo off
setlocal
set "DIR=%~dp0"
set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
if "%JAVA_HOME%"=="" set "JAVA_EXE=java"
"%JAVA_EXE%" -classpath "%DIR%.mvn\wrapper\maven-wrapper.jar" "-Dmaven.multiModuleProjectDirectory=%DIR%." org.apache.maven.wrapper.MavenWrapperMain %*
